import { describe, expect, it, vi } from 'vitest';
import { parseLevel } from './map.ts';
import { castColumns } from './raycaster.ts';
import {
  DEFAULT_PALETTE,
  SUN_ANGLE,
  WALL_TEXTURES,
  directionScreenX,
  doorTextureKey,
  fade,
  floorGrid,
  fogged,
  lightFactor,
  mixColor,
  renderFrame,
  shade,
  type Ctx2D,
} from './renderer.ts';

function fakeContext() {
  const calls: { fill: string; rect: number[] }[] = [];
  const ctx: Ctx2D = {
    fillStyle: '',
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    drawImage: vi.fn(),
    fillRect(x, y, w, h) {
      calls.push({ fill: String(this.fillStyle), rect: [x, y, w, h] });
    },
  };
  return { ctx, calls };
}

const FOV = Math.PI / 3;

describe('couleurs', () => {
  it('assombrit une couleur', () => {
    expect(shade('#ff8000', 0.5)).toBe('#804000');
    expect(shade('#ffffff', 2)).toBe('#ffffff');
    expect(shade('rouge', 0.5)).toBe('rouge');
  });

  it('mélange deux couleurs', () => {
    expect(mixColor('#000000', '#ffffff', 0)).toBe('#000000');
    expect(mixColor('#000000', '#ffffff', 1)).toBe('#ffffff');
    expect(mixColor('#000000', '#ff0000', 0.5)).toBe('#800000');
    expect(mixColor('#000000', '#ffffff', 9)).toBe('#ffffff');
    expect(mixColor('rouge', '#ffffff', 0.5)).toBe('rouge');
  });
});

describe('lightFactor', () => {
  it('diminue avec la distance et sur les faces y', () => {
    expect(lightFactor(0, 0)).toBe(1);
    expect(lightFactor(5, 0)).toBeLessThan(1);
    expect(lightFactor(0, 1)).toBe(0.75);
  });
});

describe('directionScreenX', () => {
  it('place une direction sur l’écran ou la masque derrière la caméra', () => {
    expect(directionScreenX(0, 0, FOV, 100)).toBeCloseTo(50);
    expect(directionScreenX(0, 0.3, FOV, 100)).toBeGreaterThan(50);
    expect(directionScreenX(0, -0.3, FOV, 100)).toBeLessThan(50);
    expect(directionScreenX(0, Math.PI, FOV, 100)).toBeNull();
    expect(directionScreenX(Math.PI * 4, 0, FOV, 100)).toBeCloseTo(50);
  });
});

describe('floorGrid', () => {
  it('trace des segments de grille dans la moitié basse de l’écran', () => {
    const rows = floorGrid({ x: 2.5, y: 2.5, angle: 0.4 }, 160, 90, FOV);
    const rects = rows.flatMap((row) => row.rects);
    expect(rects.length).toBeGreaterThan(10);
    for (const rect of rects) {
      expect(rect.y).toBeGreaterThan(45);
      expect(rect.x).toBeGreaterThanOrEqual(0);
      expect(rect.x + rect.width).toBeLessThanOrEqual(161);
    }
    expect(rows.every((row) => row.distance <= 10)).toBe(true);
  });

  it('trace une ligne horizontale quand une ligne du sol est parallèle à l’écran', () => {
    const rows = floorGrid({ x: 0.5, y: 0.5, angle: 0 }, 100, 60, FOV);
    expect(rows.some((row) => row.rects.some((rect) => rect.width === 100))).toBe(true);
  });
});

describe('renderFrame', () => {
  const { map } = parseLevel(['#####', '#P.1#', '#####']);
  const view = { x: 1.5, y: 1.5, angle: 0 };
  const columns = castColumns(map, view, FOV, 8);

  it('dessine le ciel en bandes, le sol puis les murs', () => {
    const { ctx, calls } = fakeContext();
    renderFrame(ctx, 80, 60, columns);
    expect(calls[0]).toEqual({ fill: DEFAULT_PALETTE.skyTop, rect: [0, 0, 80, 4] });
    expect(calls).toContainEqual({ fill: DEFAULT_PALETTE.floor, rect: [0, 30, 80, 30] });
    // 12 sky bands + floor, then each wall column: a body and two neon rims (or one glowing edge).
    expect(calls.length).toBeGreaterThan(13 + columns.length);
  });

  it('colore les bornes selon la palette et dessine soleil et grille avec la caméra', () => {
    const { ctx, calls } = fakeContext();
    const palette = { ...DEFAULT_PALETTE, kiosks: { '1': '#00ff00' } };
    renderFrame(ctx, 80, 60, columns, { palette, view, fov: FOV });
    expect(calls.some((call) => /^#00[0-9a-f]{2}00$/.test(call.fill))).toBe(true);

    const { ctx: sunCtx, calls: sunCalls } = fakeContext();
    renderFrame(sunCtx, 80, 60, [], { view: { ...view, angle: SUN_ANGLE } });
    expect(sunCalls.some((call) => call.fill === DEFAULT_PALETTE.sunTop)).toBe(true);
  });

  it('ignore les colonnes sans impact et les listes vides', () => {
    const { ctx, calls } = fakeContext();
    renderFrame(ctx, 10, 10, [{ hit: null, perpDistance: Infinity }]);
    renderFrame(ctx, 10, 10, []);
    expect(calls).toHaveLength(26);
  });

  it('garde les bornes lumineuses malgré la distance', () => {
    const { map: far } = parseLevel(['##########', '#P.......1', '##########']);
    const ahead = castColumns(far, { x: 1.5, y: 1.5, angle: 0 }, FOV, 3);
    const { ctx, calls } = fakeContext();
    renderFrame(ctx, 30, 30, ahead);
    expect(calls.some((call) => call.fill === shade(DEFAULT_PALETTE.cells.kiosk, 0.85))).toBe(true);
  });

  it('utilise la couleur par défaut des bornes inconnues', () => {
    const { map: kioskMap } = parseLevel(['###', '#P#', '#9#']);
    const down = castColumns(kioskMap, { x: 1.5, y: 1.5, angle: Math.PI / 2 }, FOV, 3);
    const center = down[1];
    const { ctx, calls } = fakeContext();
    renderFrame(ctx, 30, 30, down);
    // Kiosks glow: never darker than 0.85, even on a shaded face.
    const fog = lightFactor(center?.perpDistance ?? 0, center?.hit?.side ?? 0);
    const expected = shade(DEFAULT_PALETTE.cells.kiosk, Math.max(0.85, fog));
    expect(calls.some((call) => call.fill === expected)).toBe(true);
  });
});

it('échantillonne la tranche de la texture SVG et distingue un mur destructible', () => {
  const stone = { width: 192, height: 192 } as HTMLCanvasElement;
  const fracture = { width: 160, height: 160 } as HTMLCanvasElement;
  const images = new Map([
    [WALL_TEXTURES.wall, [stone]],
    [WALL_TEXTURES.breakable, [fracture]],
  ]);
  const { ctx, calls } = fakeContext();
  const hit = { distance: 1, cellX: 2, cellY: 1, side: 0, wallX: 0.25 } as const;
  renderFrame(
    ctx,
    80,
    60,
    [
      { perpDistance: 1, hit: { ...hit, cell: { kind: 'wall' } } },
      { perpDistance: 2, hit: { ...hit, cell: { kind: 'breakable' } } },
    ],
    { images, palette: { ...DEFAULT_PALETTE, ceiling: '#151923' } },
  );
  expect(ctx.drawImage).toHaveBeenNthCalledWith(1, stone, 48, 0, 1, 192, 0, 0, 40, 60);
  expect(ctx.drawImage).toHaveBeenNthCalledWith(2, fracture, 40, 0, 1, 160, 40, 15, 40, 30);
  expect(calls[0]?.fill).toBe('#151923');
  expect(calls.some(({ fill }) => fill.startsWith('rgba(0, 0, 0,'))).toBe(true);
});

it('conserve les coordonnées murales en gros plan et filtre les détails au loin', () => {
  const tile = { width: 128, height: 128 } as HTMLCanvasElement;
  const small = { width: 64, height: 64 } as HTMLCanvasElement;
  const images = new Map([[WALL_TEXTURES.wall, [tile, small]]]);
  const hit = {
    distance: 1,
    cellX: 2,
    cellY: 1,
    side: 0,
    wallX: 0.5,
    cell: { kind: 'wall' },
  } as const;
  const { ctx } = fakeContext();
  renderFrame(ctx, 10, 64, [{ hit, perpDistance: 0.125 }], { images });
  expect(ctx.drawImage).toHaveBeenCalledWith(tile, 64, 56, 1, 16, 0, 0, 10, 64);
  renderFrame(ctx, 10, 64, [{ hit, perpDistance: 4 }], { images });
  expect(ctx.drawImage).toHaveBeenCalledWith(small, 32, 0, 1, 64, 0, 24, 10, 16);
});

describe('décor', () => {
  const hit = {
    distance: 1,
    cellX: 2,
    cellY: 1,
    side: 0,
    wallX: 0.5,
    cell: { kind: 'wall' },
  } as const;
  const view = { x: 1.5, y: 1.5, angle: 0 };
  const stone = { width: 192, height: 192 } as HTMLCanvasElement;
  const velvet = { width: 64, height: 64 } as HTMLCanvasElement;
  const wallSkins = [{ x0: 1, y0: 1, x1: 1, y1: 1, sources: ['velvet.svg'] }];

  it('habille un mur avec le revêtement de la salle d’où on le regarde', () => {
    const images = new Map([
      [WALL_TEXTURES.wall, [stone]],
      ['velvet.svg', [velvet]],
    ]);
    const { ctx } = fakeContext();
    renderFrame(ctx, 10, 64, [{ hit, perpDistance: 1 }], { images, view, wallSkins });
    expect(ctx.drawImage).toHaveBeenCalledWith(velvet, 32, 0, 1, 64, 0, 0, 10, 64);
  });

  it('garde la pierre tant que le revêtement n’est pas chargé, ou pour un mur fissuré', () => {
    const images = new Map([[WALL_TEXTURES.wall, [stone]]]);
    const { ctx } = fakeContext();
    renderFrame(ctx, 10, 64, [{ hit, perpDistance: 1 }], { images, view, wallSkins });
    expect(ctx.drawImage).toHaveBeenCalledWith(stone, 96, 0, 1, 192, 0, 0, 10, 64);

    const withSkin = new Map([...images, ['velvet.svg', [velvet]]]);
    const { ctx: cracked } = fakeContext();
    const breakable = { ...hit, cell: { kind: 'breakable' } } as const;
    renderFrame(cracked, 10, 64, [{ hit: breakable, perpDistance: 1 }], {
      images: withSkin,
      view,
      wallSkins,
    });
    expect(cracked.drawImage).not.toHaveBeenCalled();
  });

  it('pose les tapis sur le sol, assombris par la distance', () => {
    const { map } = parseLevel(['#######', '#P....#', '#######']);
    const ahead = { x: 1.5, y: 1.5, angle: 0 };
    const columns = castColumns(map, ahead, FOV, 20);
    const rug = { x0: 2.5, y0: 1, x1: 4.5, y1: 2, color: '#ff0000' };
    const { ctx, calls } = fakeContext();
    renderFrame(ctx, 80, 60, columns, { view: ahead, fov: FOV, decals: [rug] });
    const reds = calls.filter((call) => /^#[0-9a-f]{2}0000$/.test(call.fill));
    expect(reds.length).toBeGreaterThan(0);
    for (const call of reds) expect(call.rect[3]).toBe(1);
    // Farther rows are darker.
    expect(new Set(reds.map((call) => call.fill)).size).toBeGreaterThan(1);
  });
});

describe('brouillard teinté et objet visé', () => {
  it('fond les couleurs vers la teinte du brouillard', () => {
    expect(fade('#ffffff', 1, '#102030')).toBe('#ffffff');
    expect(fade('#ffffff', 0, '#102030')).toBe('#102030');
    expect(fade('#ff8000', 0.5)).toBe(shade('#ff8000', 0.5));
    expect(fogged('#ffffff', 0, '#102030')).toBe('#102030');
    expect(fogged('#ffffff', 0.5)).toBe(fogged('#ffffff', 0.5));
  });

  it('teinte murs et sol au loin, et encadre l’objet visé', () => {
    const { map } = parseLevel(['########', '#P.....#', '########']);
    const view = { x: 1.5, y: 1.5, angle: 0 };
    const columns = castColumns(map, view, FOV, 16);
    const work = { x: 3.5, y: 1.5, src: 'w.svg', height: 1 };
    const images = new Map([
      ['w.svg', [{ width: 16, height: 16 } as HTMLCanvasElement]],
      [WALL_TEXTURES.wall, [{ width: 16, height: 16 } as HTMLCanvasElement]],
    ]);
    const { ctx, calls } = fakeContext();
    renderFrame(ctx, 80, 60, columns, {
      view,
      fov: FOV,
      images,
      objects: [work],
      fog: '#204060',
      highlight: work,
      decals: [{ x0: 3, y0: 1, x1: 4, y1: 2, color: '#ffffff' }],
    });
    expect(calls.some(({ fill }) => fill.startsWith('rgba(32, 64, 96,'))).toBe(true);
    expect(calls.some(({ fill }) => fill === '#fffb96')).toBe(true);
    expect(ctx.drawImage).toHaveBeenCalledWith(
      images.get('w.svg')?.[0],
      expect.any(Number),
      0,
      expect.any(Number),
      16,
      expect.any(Number),
      expect.any(Number),
      expect.any(Number),
      expect.any(Number),
    );
  });
});

it('dessine une vraie porte : la sienne, sinon la porte générique, sinon sa couleur', () => {
  const hit = {
    distance: 1,
    cellX: 2,
    cellY: 1,
    side: 0,
    wallX: 0.5,
    cell: { kind: 'door', doorId: 'a' },
  } as const;
  const own = { width: 64, height: 64 } as HTMLCanvasElement;
  const generic = { width: 32, height: 32 } as HTMLCanvasElement;
  const { ctx } = fakeContext();
  renderFrame(ctx, 10, 64, [{ hit, perpDistance: 1 }], {
    images: new Map([
      [doorTextureKey('a'), [own]],
      [WALL_TEXTURES.door, [generic]],
    ]),
  });
  expect(ctx.drawImage).toHaveBeenCalledWith(own, 32, 0, 1, 64, 0, 0, 10, 64);
  renderFrame(ctx, 10, 64, [{ hit: { ...hit, cell: { kind: 'door' } }, perpDistance: 1 }], {
    images: new Map([[WALL_TEXTURES.door, [generic]]]),
  });
  expect(ctx.drawImage).toHaveBeenCalledWith(generic, 16, 0, 1, 32, 0, 0, 10, 64);
  const { ctx: plain, calls } = fakeContext();
  renderFrame(plain, 10, 64, [{ hit, perpDistance: 1 }], { images: new Map() });
  expect(plain.drawImage).not.toHaveBeenCalled();
  const doorColor = fade(DEFAULT_PALETTE.cells.door, lightFactor(1, 0));
  expect(calls.some(({ fill }) => fill === doorColor)).toBe(true);
});
