/**
 * Mnémo, original pixel-art sprite: a small holographic saucer from 2046.
 * One letter per pixel; runs of the same color become a single <rect>.
 */
const PIXELS = [
  '....cccccc....',
  '...cwwwwwwc...',
  '..cwwkwwkwwc..',
  '..cwwwwwwwwc..',
  'pppppppppppppp',
  'pyppyppyppyppp',
  '.pppppppppppp.',
  '...mm....mm...',
  '..m..m..m..m..',
] as const;

const COLORS: Readonly<Record<string, string>> = {
  c: '#01cdfe',
  w: '#d9f7ff',
  k: '#1a0b33',
  p: '#ff71ce',
  y: '#fffb96',
  m: '#05ffa1',
};

export interface PixelRun {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly color: string;
}

/** Horizontal runs of identical pixels ('.' = transparent). */
export function pixelRuns(rows: readonly string[], colors: Readonly<Record<string, string>>) {
  const runs: PixelRun[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const char = row[x] ?? '.';
      let end = x + 1;
      while (row[end] === char) end++;
      const color = colors[char];
      if (color) runs.push({ x, y, width: end - x, color });
      x = end;
    }
  });
  return runs;
}

const RUNS = pixelRuns(PIXELS, COLORS);

export function MnemoSprite() {
  return (
    <svg
      className="mnemo-sprite"
      viewBox={`0 0 ${PIXELS[0].length} ${PIXELS.length}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {RUNS.map((run) => (
        <rect
          key={`${run.x}-${run.y}`}
          x={run.x}
          y={run.y}
          width={run.width}
          height={1}
          fill={run.color}
        />
      ))}
    </svg>
  );
}
