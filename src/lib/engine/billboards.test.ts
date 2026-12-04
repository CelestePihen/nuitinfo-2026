import { describe, expect, it, vi } from 'vitest';
import {
  drawBillboards,
  inspectableBillboard,
  loadSceneImages,
  type Billboard,
} from './billboards.ts';
import { parseLevel } from './map.ts';

const SRC = '/museum/objects/webb.svg';
const action = { label: 'Télescope', path: '/salles/espace#webb' };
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
