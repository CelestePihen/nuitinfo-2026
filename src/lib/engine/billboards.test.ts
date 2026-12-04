import { describe, expect, it, vi } from 'vitest';
import {
  drawBillboards,
  drawHighlight,
  drawLabelled,
  drawPlaque,
  inspectableBillboard,
  loadSceneImages,
  type Billboard,
  type HighlightContext,
} from './billboards.ts';
import { parseLevel } from './map.ts';

const SRC = '/museum/objects/webb.svg';
const action = { label: 'Télescope', path: '/salles/cosmos#webb' };
const object: Billboard = { x: 2.5, y: 1.5, src: SRC, height: 1, action };
const { map } = parseLevel(['######', '#P...#', '######']);
const view = { x: 1.5, y: 1.5, angle: 0 };
const image = { width: 160, height: 160 } as HTMLCanvasElement;
const images = new Map([[SRC, [image]]]);
const FOV = Math.PI / 3;
const unobstructed = { hit: null, perpDistance: Infinity };

describe('objets exposés', () => {
  it('charge chaque SVG local une seule fois', () => {
    const drawImage = vi.fn();
    const Image = vi.fn(
      class extends EventTarget {
        naturalWidth = 4;
        naturalHeight = 4;
        set src(_src: string) {
          this.dispatchEvent(new Event('load'));
        }
      },
    );
    vi.stubGlobal('Image', Image);
    vi.stubGlobal('document', { createElement: () => ({ getContext: () => ({ drawImage }) }) });
    try {
      const loaded = loadSceneImages([SRC, SRC], ['/wall.svg']);
      expect(loaded.get(SRC)?.map((tile) => tile.width)).toEqual([4]);
      expect(loaded.get('/wall.svg')?.map((tile) => tile.width)).toEqual([4, 2, 1]);
      expect(Image).toHaveBeenCalledTimes(2);
      expect(drawImage).toHaveBeenCalledTimes(4);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('sélectionne l’objet visible à portée le plus proche dans la direction du regard', () => {
    const farther = { ...object, x: 3, action: { ...action, label: 'Autre objet' } };
    expect(inspectableBillboard(map, view, [farther, object])).toBe(action);
    expect(inspectableBillboard(map, view, [{ ...object, x: 3.5 }])).toBeUndefined();
    expect(inspectableBillboard(map, { ...view, angle: Math.PI }, [object])).toBeUndefined();
    expect(
      inspectableBillboard(map, view, [{ x: object.x, y: object.y, src: SRC, height: 1 }]),
    ).toBeUndefined();
    const blocked = parseLevel(['#####', '#P#.#', '#####']).map;
    expect(
      inspectableBillboard(blocked, { ...view, x: 1.9 }, [{ ...object, x: 3.1 }]),
    ).toBeUndefined();
  });

  it('garde la face entière orientée vers la caméra quand le visiteur change de côté', () => {
    const drawImage = vi.fn();
    const columns = Array.from({ length: 10 }, () => unobstructed);
    drawBillboards({ drawImage }, 100, 60, columns, view, FOV, [object], images);
    drawBillboards(
      { drawImage },
      100,
      60,
      columns,
      { x: 3.5, y: 1.5, angle: Math.PI },
      FOV,
      [object],
      images,
    );
    expect(drawImage).toHaveBeenCalledTimes(2);
    expect(drawImage.mock.calls[0]).toEqual([image, 0, 0, 160, 160, 20, 0, 60, 60]);
    expect(drawImage.mock.calls[1]?.[1]).toBeCloseTo(0);
    expect(drawImage.mock.calls[1]?.[3]).toBeCloseTo(160);
    expect(drawImage.mock.calls[1]?.[5]).toBeCloseTo(20);
  });

  it('masque la partie derrière un mur et ignore les objets hors champ ou non chargés', () => {
    const drawImage = vi.fn();
    const columns = [{ hit: null, perpDistance: 0.9 }, unobstructed];
    drawBillboards(
      { drawImage },
      100,
      60,
      columns,
      view,
      FOV,
      [object, { ...object, x: 0.5 }, { ...object, src: '/missing.svg' }, { ...object, y: 20 }],
      images,
    );
    expect(drawImage).toHaveBeenCalledExactlyOnceWith(image, 80, 0, 80, 160, 50, 0, 30, 60);

    drawImage.mockClear();
    drawBillboards({ drawImage }, 100, 60, [], view, FOV, [object], images);
    expect(drawImage).not.toHaveBeenCalled();
  });

  it('dessine les objets les plus proches au premier plan', () => {
    const drawImage = vi.fn();
    drawBillboards(
      { drawImage },
      100,
      60,
      [unobstructed],
      view,
      FOV,
      [object, { ...object, x: 3.5 }],
      images,
    );
    expect(drawImage.mock.calls.map((call) => call[8])).toEqual([30, 60]);
  });
});

function plaqueContext() {
  return {
    fillStyle: '',
    font: '',
    textAlign: '',
    textBaseline: '',
    fillRect: vi.fn(),
    fillText: vi.fn(),
  };
}

/** Promise resolved on demand (stands for document.fonts.ready). */
function deferred() {
  let settle: (() => void) | undefined;
  const promise = new Promise<void>((done) => {
    settle = done;
  });
  return { promise, resolve: () => settle?.() };
}

describe('cartels et objet visé', () => {
  it('dessine un cartel : l’année en doré, puis le titre', () => {
    const ctx = plaqueContext();
    const canvas = { width: 0, height: 0, getContext: () => ctx };
    vi.stubGlobal('document', { createElement: () => canvas });
    try {
      expect(drawPlaque(['2021', 'Télescope James Webb'])).toBe(canvas);
      expect(canvas.width / canvas.height).toBeGreaterThan(1);
      expect(ctx.fillText.mock.calls.map((call) => call[0])).toEqual([
        '2021',
        'Télescope James Webb',
      ]);
      expect(ctx.fillText.mock.calls[1]?.[2]).toBeGreaterThan(ctx.fillText.mock.calls[0]?.[2]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('renonce au cartel sans contexte 2D et charge les cartels avec les images', async () => {
    vi.stubGlobal('document', { createElement: () => ({ getContext: () => null }) });
    try {
      expect(drawPlaque(['2021'])).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
    const ctx = plaqueContext();
    const canvas = { width: 0, height: 0, getContext: () => ctx };
    const { promise, resolve } = deferred();
    const fonts = { ready: promise };
    vi.stubGlobal('document', { createElement: () => canvas, fonts });
    try {
      const label = { x: 1, y: 1, src: 'cartel:webb', height: 0.3, text: ['2021'] };
      const loaded = loadSceneImages([], [], [label, { ...label, src: 'cartel:vide', text: [] }]);
      expect(loaded.has('cartel:webb')).toBe(false);
      resolve();
      await promise;
      expect(loaded.get('cartel:webb')).toEqual([canvas]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('éclaire l’objet visé et l’encadre, puis rétablit le contexte', () => {
    const ctx: HighlightContext = {
      fillStyle: '',
      globalAlpha: 1,
      globalCompositeOperation: 'source-over',
      drawImage: vi.fn(),
      fillRect: vi.fn(),
    };
    const columns = Array.from({ length: 10 }, () => unobstructed);
    const screen = { view, width: 100, height: 60, fov: FOV };
    drawHighlight(ctx, screen, columns, object, images, '#fffb96');
    expect(ctx.drawImage).toHaveBeenCalledTimes(1);
    expect(ctx.fillRect).toHaveBeenCalledTimes(8);
    expect(ctx.fillStyle).toBe('#fffb96');
    expect(ctx.globalAlpha).toBe(1);
    expect(ctx.globalCompositeOperation).toBe('source-over');

    const idle = { ...ctx, drawImage: vi.fn(), fillRect: vi.fn() };
    drawHighlight(idle, screen, [], object, images, '#fffb96');
    drawHighlight(idle, screen, columns, { ...object, x: 0.5 }, images, '#fffb96');
    expect(idle.fillRect).not.toHaveBeenCalled();
  });
});

describe('textures avec texte', () => {
  const label = {
    key: 'door:a',
    base: '/door.svg',
    text: '2006',
    box: [0.25, 0, 0.5, 0.125],
  } as const;

  it('peint le texte centré dans sa boîte, par-dessus l’image de base', () => {
    const ctx = { ...plaqueContext(), drawImage: vi.fn() };
    const canvas = { width: 0, height: 0, getContext: () => ctx };
    vi.stubGlobal('document', { createElement: () => canvas });
    try {
      const base = { naturalWidth: 192, naturalHeight: 192 } as HTMLImageElement;
      expect(drawLabelled(base, label)).toBe(canvas);
      expect(ctx.drawImage).toHaveBeenCalledWith(base, 0, 0, 192, 192);
      expect(ctx.fillText).toHaveBeenCalledWith('2006', 96, 12, expect.any(Number));
      vi.stubGlobal('document', { createElement: () => ({ getContext: () => null }) });
      expect(drawLabelled(base, label)).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('compose chaque porte avec son année une fois l’image de base chargée', () => {
    const drawImage = vi.fn();
    const Image = vi.fn(
      class extends EventTarget {
        naturalWidth = 4;
        naturalHeight = 4;
        set src(_src: string) {
          this.dispatchEvent(new Event('load'));
        }
      },
    );
    vi.stubGlobal('Image', Image);
    vi.stubGlobal('document', {
      createElement: () => ({ getContext: () => ({ ...plaqueContext(), drawImage }) }),
    });
    try {
      const loaded = loadSceneImages([], [], [], [label]);
      expect(loaded.get('/door.svg')?.length).toBe(3);
      expect(loaded.get('door:a')?.length).toBe(3);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
