'use client';
import { useRef, useState, type PointerEvent } from 'react';
import { FLOOR_REACH, HALF_ARC, HALL_RADIUS, sculptureSpot, type Exhibit } from '@/lib/exhibition/types';

interface FloorPlanProps {
  exhibits: Exhibit[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Live position while dragging (not saved yet). */
  onDrag: (id: string, change: Partial<Exhibit>) => void;
  /** Drag finished: save the final position. */
  onDrop: (exhibit: Exhibit) => void;
}

const R = HALL_RADIUS;
const PILLAR_OFFSET = 2.3 / Math.SQRT2;
const round = (value: number) => Math.round(value * 10) / 10;

/** Painting position on the plan: on the хана, at its angle from the door (door = bottom). */
function wallPoint(wall: 'left' | 'right', along: number) {
  const turn = along / R;
  const side = wall === 'left' ? -1 : 1;
  return { x: side * Math.sin(turn) * (R - 0.3), y: Math.cos(turn) * (R - 0.3), degrees: (side * turn * 180) / Math.PI };
}

/** Top-down plan of the round hall, door at the bottom. Drag pictures round the хана and sculptures anywhere. */
export function FloorPlan({ exhibits, selectedId, onSelect, onDrag, onDrop }: FloorPlanProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const toPlan = (event: PointerEvent) => {
    const matrix = svgRef.current?.getScreenCTM();
    if (!matrix) return null;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    return { x: point.x, z: point.y };
  };

  const move = (event: PointerEvent) => {
    const exhibit = exhibits.find((item) => item.id === draggingId);
    const point = toPlan(event);
    if (!exhibit || !point) return;
    if (exhibit.kind === 'painting') {
      const angle = Math.atan2(-point.x, point.z);
      onDrag(exhibit.id, { wall: angle >= 0 ? 'left' : 'right', along: round(Math.min(HALF_ARC, Math.max(1.5, Math.abs(angle) * R))) });
      return;
    }
    const distance = Math.hypot(point.x, point.z);
    const shrink = distance > FLOOR_REACH ? FLOOR_REACH / distance : 1;
    onDrag(exhibit.id, { x: round(point.x * shrink), along: round(R - point.z * shrink) });
  };

  const drop = () => {
    const exhibit = exhibits.find((item) => item.id === draggingId);
    setDraggingId(null);
    if (exhibit) onDrop(exhibit);
  };

  const start = (event: PointerEvent, id: string) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    onSelect(id);
    setDraggingId(id);
  };

  return (
    <svg
      ref={svgRef}
      viewBox={`${-R - 1.5} ${-R - 1.5} ${2 * R + 3} ${2 * R + 3}`}
      className="mx-auto w-full max-w-xl touch-none select-none rounded-2xl bg-[#1b1812]"
      onPointerMove={draggingId ? move : undefined}
      onPointerUp={draggingId ? drop : undefined}
      role="application"
      aria-label="Танхимын төлөвлөгөө"
    >
      <circle r={R} fill="#2a241b" stroke="#c3a067" strokeWidth={0.15} />
      <circle r={5.1} fill="none" stroke="#5a241d" strokeWidth={1.1} opacity={0.7} />
      <circle r={2.6} fill="none" stroke="#c9531f" strokeWidth={0.12} strokeDasharray="0.3 0.2" />
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <circle key={`${sx}${sz}`} cx={sx * PILLAR_OFFSET} cy={sz * PILLAR_OFFSET} r={0.3} fill="#a3161a" />))}
      <rect x={-1.2} y={R - 0.2} width={2.4} height={0.5} fill="#c9531f" />
      <text y={R + 1.1} fontSize={0.7} fill="#cfc6b5" textAnchor="middle">
        орц
      </text>
      <text y={-R - 0.5} fontSize={0.7} fill="#cfc6b5" textAnchor="middle">
        хоймор
      </text>

      {exhibits.map((exhibit) => {
        const isSelected = exhibit.id === selectedId;
        const stroke = isSelected ? '#f3ede1' : 'none';
        const opacity = exhibit.isHidden ? 0.3 : 1;
        if (exhibit.kind === 'painting') {
          const width = exhibit.size * (exhibit.image.width / exhibit.image.height);
          const { x, y, degrees } = wallPoint(exhibit.wall, exhibit.along);
          return (
            <rect
              key={exhibit.id}
              x={-width / 2}
              y={-0.25}
              width={width}
              height={0.5}
              rx={0.08}
              transform={`translate(${x} ${y}) rotate(${-degrees})`}
              fill="#c3a067"
              stroke={stroke}
              strokeWidth={0.1}
              opacity={opacity}
              className="cursor-grab"
              onPointerDown={(event) => start(event, exhibit.id)}
            >
              <title>{exhibit.title}</title>
            </rect>
          );
        }
        const spot = sculptureSpot(exhibit);
        return (
          <circle
            key={exhibit.id}
            cx={spot.x}
            cy={spot.z}
            r={0.45 * Math.max(0.7, exhibit.scale)}
            fill={exhibit.form === 'stupa' ? '#e2b866' : exhibit.form === 'urn' ? '#8a5f38' : '#cfc6b5'}
            stroke={stroke}
            strokeWidth={0.1}
            opacity={opacity}
            className="cursor-grab"
            onPointerDown={(event) => start(event, exhibit.id)}
          >
            <title>{exhibit.title}</title>
          </circle>
        );
      })}
    </svg>
  );
}
