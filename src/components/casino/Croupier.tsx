import { pixelRuns } from '../MnemoSprite.tsx';

/**
 * The holographic dealer of the Grand Time Casino: original pixel-art sprite
 * (visor, bow tie, hands on the table) and a speech bubble read by screen readers.
 */
const PIXELS = [
  '....cccccc....',
  '...cwwwwwwc...',
  '..cwvvvvvvwc..',
  '..cwwwwwwwwc..',
  '...cwwmmwwc...',
  '....cccccc....',
  '.....yyyy.....',
  '..pppyyyyppp..',
  '.pppppppppppp.',
  '.pp.pppppp.pp.',
  'ggggggggggggww',
] as const;

const COLORS: Readonly<Record<string, string>> = {
  c: '#01cdfe',
  w: '#d9f7ff',
  v: '#ff71ce',
  m: '#b967ff',
  y: '#fffb96',
  p: '#b967ff',
  g: '#05ffa1',
};

const RUNS = pixelRuns(PIXELS, COLORS);

export type Mood = 'idle' | 'think' | 'win' | 'lose';

export function Croupier({ message, mood }: { readonly message: string; readonly mood: Mood }) {
  return (
    <figure className={`croupier croupier--${mood}`}>
      <svg
        className="croupier__sprite"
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
      <figcaption>
        <span className="visually-hidden">Le croupier : </span>
        <output className="croupier__bubble" aria-live="polite">
          {message}
        </output>
      </figcaption>
    </figure>
  );
}
