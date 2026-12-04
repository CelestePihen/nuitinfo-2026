import { memo } from 'react';
import type { Billboard } from '../lib/engine/billboards.ts';
import type { Camera } from '../lib/engine/camera.ts';
import type { ColoredArea } from '../lib/engine/decor.ts';
import type { GridMap } from '../lib/engine/map.ts';

interface FloorPlanProps {
  readonly map: GridMap;
  readonly objects?: readonly Billboard[] | undefined;
  /** Rooms tinted with their accent color (inclusive cell bounds). */
  readonly regions?: readonly ColoredArea[] | undefined;
}

// Only the arrow moves between HUD updates. Rebuild the floor plan when the map changes.
const FloorPlan = memo(function FloorPlan({ map, objects, regions }: FloorPlanProps) {
  const tiles = { empty: '', exit: '', breakable: '', door: '', kiosk: '' };
  map.cells.forEach(({ kind }, index) => {
    if (kind === 'wall') return;
    tiles[kind] += `M${index % map.width} ${Math.floor(index / map.width)}h1v1h-1z`;
  });
  return (
    <g shapeRendering="crispEdges">
      <path d={tiles.empty} fill="#597287" />
      <path d={tiles.breakable} fill="#ac806c" />
      <path d={tiles.door + tiles.kiosk} fill="#d8a6ef" />
      <path d={tiles.exit} fill="#7af6be" />
      {regions?.map(({ x0, y0, x1, y1, color }) => (
        <rect
          key={`${x0} ${y0}`}
          className="mini-map__region"
          x={x0}
          y={y0}
          width={x1 - x0 + 1}
          height={y1 - y0 + 1}
          fill={color}
          fillOpacity={0.7}
        />
      ))}
      {objects?.map(({ x, y, src }) => (
        <circle key={src} cx={x} cy={y} r={0.3} fill="#ffda91" />
      ))}
    </g>
  );
});

export function MiniMap({
  map,
  objects,
  regions,
  camera,
}: FloorPlanProps & { readonly camera: Camera }) {
  return (
    <svg
      className="mini-map"
      viewBox={`-0.5 -0.5 ${map.width + 1} ${map.height + 1}`}
      role="img"
      aria-label="Mini-carte, nord en haut. La flèche indique ta position et ta direction."
    >
      <FloorPlan map={map} objects={objects} regions={regions} />
      <path
        className="mini-map__player"
        transform={`translate(${camera.x} ${camera.y}) rotate(${(camera.angle * 180) / Math.PI})`}
        d="M1.2 0 -0.75 -0.75 -0.43 0 -0.75 0.75Z"
        fill="#fff89f"
        stroke="#21152f"
        strokeWidth={0.24}
        strokeLinejoin="round"
      />
    </svg>
  );
}
