import { useRef, useState } from 'react';
import type { CSSProperties, MouseEvent, PointerEvent } from 'react';
import type { Machine, TraceEntry } from '@turin/core';

export type NodePosition = { x: number; y: number };

type GraphProps = {
  machine: Machine;
  detailed?: boolean;
  applied?: TraceEntry;
  state: string;
  selected: string | null;
  editable: boolean;
  positions: Record<string, NodePosition>;
  onSelect: (state: string) => void;
  onAddState: (point: NodePosition) => void;
  onMoveState: (state: string, point: NodePosition) => void;
  onConnect: (from: string, to: string) => void;
  onDeleteState: (state: string) => void;
  onMarkAccept: (state: string) => void;
};

const WIDTH = 480;
const HEIGHT = 288;

function coordinates(event: MouseEvent<SVGElement> | PointerEvent<SVGElement>, svg: SVGSVGElement): NodePosition {
  const height = Number(svg.getAttribute('viewBox')?.split(' ')[3]) || HEIGHT;
  const matrix = svg.getScreenCTM?.();
  if (matrix && typeof DOMPoint !== 'undefined') {
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    return { x: Math.max(20, Math.min(WIDTH - 20, point.x)), y: Math.max(20, Math.min(height - 20, point.y)) };
  }
  const rect = svg.getBoundingClientRect();
  if (!rect.width || !rect.height) return { x: WIDTH / 2, y: height / 2 };
  return {
    x: Math.max(20, Math.min(WIDTH - 20, (event.clientX - rect.left) * WIDTH / rect.width)),
    y: Math.max(20, Math.min(height - 20, (event.clientY - rect.top) * height / rect.height))
  };
}

export function StateGraph({
  machine, detailed = false, applied, state, selected, editable, positions,
  onSelect, onAddState, onMoveState, onConnect, onDeleteState, onMarkAccept
}: GraphProps) {
  const count = machine.states.length;
  const compactLayout = detailed && count <= 5;
  const height = compactLayout ? Math.max(168, ...Object.values(positions).map(p => p.y + 40)) : HEIGHT;
  const radius = compactLayout ? 24 : count > 12 ? 16 : count > 8 ? 22 : 30;
  const ordered = [machine.initialState, ...machine.states.filter(name => ![machine.initialState, machine.acceptState, machine.rejectState].includes(name)), machine.acceptState, machine.rejectState];
  const centers = new Map(machine.states.map((name, index) => {
    const a = (index / count) * 2 * Math.PI - Math.PI / 2;
    const compact = { x: 64 + ordered.indexOf(name) * (352 / Math.max(1, ordered.length - 1)), y: 100 };
    const point = positions[name] ?? (compactLayout ? compact : { x: 240 + Math.cos(a) * 155, y: 144 + Math.sin(a) * (detailed ? 72 : 91) });
    return [name, point] as const;
  }));
  const gesture = useRef<{ from: string; type: 'connect' | 'move' } | null>(null);
  const [preview, setPreview] = useState<{ from: string; point: NodePosition } | null>(null);

  function finishGesture(event: PointerEvent<SVGSVGElement>) {
    const current = gesture.current;
    if (!current) return;
    const point = coordinates(event, event.currentTarget);
    if (current.type === 'connect') {
      const target = machine.states.find(name => {
        const node = centers.get(name)!;
        return Math.hypot(point.x - node.x, point.y - node.y) <= radius + 9;
      });
      if (target) onConnect(current.from, target);
    } else {
      onMoveState(current.from, point);
    }
    gesture.current = null;
    setPreview(null);
  }

  return <svg
    className={'machine-diagram ' + (editable ? 'is-editable' : '')}
    viewBox={`0 0 ${WIDTH} ${height}`}
    role="img"
    aria-label="Turing machine state graph"
    onPointerMove={event => {
      const current = gesture.current;
      if (!current) return;
      const point = coordinates(event, event.currentTarget);
      if (current.type === 'move') onMoveState(current.from, point);
      else setPreview({ from: current.from, point });
    }}
    onPointerUp={finishGesture}
    onPointerCancel={() => { gesture.current = null; setPreview(null); }}
  >
    <defs>
      <marker id="arrowhead" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0 0 L7 3.5 L0 7" fill="none" stroke="currentColor" strokeWidth="1.2"/>
      </marker>
    </defs>
    <rect data-testid="graph-background" width={WIDTH} height={height} fill="transparent" onDoubleClick={event => {
      if (editable) onAddState(coordinates(event, event.currentTarget.ownerSVGElement!));
    }} />
    {detailed ? <DetailedEdges machine={machine} centers={centers} radius={radius} applied={applied}/> : machine.transitions.map((t, index) => {
      const from = centers.get(t.from)!;
      const to = centers.get(t.to)!;
      if (t.from === t.to) {
        return <g key={index} opacity={state === t.from ? .9 : .38}>
          <path d={'M ' + (from.x + radius * .4) + ' ' + (from.y - radius * .8) +
            ' C ' + (from.x + radius * 2) + ' ' + (from.y - radius * 2.5) +
            ' ' + (from.x - radius * 2) + ' ' + (from.y - radius * 2.5) +
            ' ' + (from.x - radius * .4) + ' ' + (from.y - radius * .8)}
            fill="none" stroke="currentColor" strokeWidth="1.7" markerEnd="url(#arrowhead)">
            <title>{t.from + ': ' + t.read + ' / ' + t.write + ' ' + t.move}</title>
          </path>
        </g>;
      }
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const length = Math.hypot(dx, dy) || 1;
      const ox = dx / length * (radius + 3);
      const oy = dy / length * (radius + 3);
      return <line key={index} x1={from.x + ox} y1={from.y + oy}
        x2={to.x - ox} y2={to.y - oy}
        stroke="currentColor" strokeWidth="1.5"
        opacity={state === t.from ? .9 : .34}
        markerEnd="url(#arrowhead)">
        <title>{t.from + ': ' + t.read + ' / ' + t.write + ' ' + t.move + ' -> ' + t.to}</title>
      </line>;
    })}
    {preview && centers.has(preview.from) && <line className="connection-preview"
      x1={centers.get(preview.from)!.x} y1={centers.get(preview.from)!.y}
      x2={preview.point.x} y2={preview.point.y} stroke="currentColor"
      strokeDasharray="4 4" strokeWidth="2"/>}
    {machine.states.map((name, index) => {
      const p = centers.get(name)!;
      const active = name === state;
      const special = name === machine.acceptState || name === machine.rejectState;
      return <g key={name}
        style={{'--reveal-index': index} as CSSProperties}
        className={'diagram-node ' + (active ? 'is-active ' : '') + (selected === name ? 'is-selected' : '')}
        tabIndex={0} role="button" aria-label={'Inspect state ' + name}
        onClick={() => onSelect(name)}
        onDoubleClick={event => {
          event.stopPropagation();
          if (editable) onMarkAccept(name);
        }}
        onPointerDown={event => {
          if (!editable || event.button !== 0) return;
          event.preventDefault();
          gesture.current = { from: name, type: event.shiftKey ? 'connect' : 'move' };
          event.currentTarget.setPointerCapture?.(event.pointerId);
        }}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onSelect(name);
          } else if (editable && event.key === 'Delete') {
            event.preventDefault();
            onDeleteState(name);
          }
        }}>
        <circle cx={p.x} cy={p.y} r={radius} fill="var(--bg)"
          stroke="currentColor" strokeWidth={active ? 3 : 1.5}/>
        {special && <circle cx={p.x} cy={p.y} r={radius - 4}
          fill="none" stroke="currentColor" strokeWidth="1" opacity=".7"/>}
        <title>{name}</title>
        <text x={p.x} y={p.y + 3} textAnchor="middle"
          fontSize={count > 12 ? 8 : name.length > 6 ? 10 : 13} fill="currentColor">
          {count > 12 && name.length > 4 ? name.slice(0, 3) + '…' : name}
        </text>
        {detailed && special && <text x={p.x} y={p.y + radius + (active ? 22 : 13)} textAnchor="middle" fontSize="8" fill="currentColor">{name === machine.acceptState ? 'ACCEPT' : 'REJECT'}</text>}
        {active && <circle cx={p.x} cy={p.y + radius + 8} r={3} fill="currentColor"/>}
      </g>;
    })}
  </svg>;
}

function DetailedEdges({ machine, centers, radius, applied }: { machine: Machine; centers: Map<string, NodePosition>; radius: number; applied?: TraceEntry }) {
  const groups = new Map<string, typeof machine.transitions>();
  for (const transition of machine.transitions) {
    const key = JSON.stringify([transition.from, transition.to]);
    groups.set(key, [...(groups.get(key) ?? []), transition]);
  }
  return <>
    {Array.from(groups.values(), (rules, index) => {
      const { from, to } = rules[0];
      const a = centers.get(from)!;
      const b = centers.get(to)!;
      const active = rules.some(t => applied?.from === t.from && applied.read === t.read && applied.to === t.to);
      const reverse = from !== to && groups.has(JSON.stringify([to, from]));
      const dx = b.x - a.x, dy = b.y - a.y;
      const length = Math.hypot(dx, dy) || 1;
      const ux = dx / length, uy = dy / length;
      const bend = reverse ? 24 : 0;
      const mid = { x: (a.x+b.x)/2 - uy*bend, y:(a.y+b.y)/2 + ux*bend };
      const self = from === to;
      const side = a.y < 84 ? 1 : -1;
      const path = self
        ? `M ${a.x-radius*.55} ${a.y+side*radius*.82} C ${a.x-radius*1.7} ${a.y+side*radius*2.4}, ${a.x+radius*1.7} ${a.y+side*radius*2.4}, ${a.x+radius*.55} ${a.y+side*radius*.82}`
        : `M ${a.x+ux*(radius+2)} ${a.y+uy*(radius+2)} Q ${mid.x} ${mid.y} ${b.x-ux*(radius+4)} ${b.y-uy*(radius+4)}`;
      const labelX = self ? a.x : (a.x+b.x)/2-uy*bend/2;
      const labelY = self ? a.y+side*(radius*2.18+4) : (a.y+b.y)/2+ux*bend/2-8;
      return <g key={JSON.stringify([from,to])} style={{'--reveal-index': index} as CSSProperties} className={active ? 'graph-edge applied-edge' : 'graph-edge'}>
        <path d={path} fill="none" stroke="currentColor" strokeWidth={active ? 2 : 1.2} markerEnd="url(#arrowhead)"/>
        <text x={labelX} y={labelY} textAnchor="middle" fontSize={machine.states.length>8?6.5:9.5} fill="currentColor" stroke="var(--bg)" strokeWidth="2.5" paintOrder="stroke" aria-hidden="true">
          {rules.slice(0,3).map((t,i) => <tspan key={t.read} x={labelX} dy={i ? 11 : 0} className={applied?.from===t.from&&applied.read===t.read&&applied.to===t.to?'applied-rule':''}>{t.read}→{t.write},{t.move}</tspan>)}
          {rules.length>3 && <tspan x={labelX} dy="10">+{rules.length-3} rules</tspan>}
        </text>
        <title>{rules.map(t => `${t.from}: ${t.read} / ${t.write} ${t.move} → ${t.to}`).join('\n')}</title>
      </g>;
    })}
    {(() => { const p = centers.get(machine.initialState)!; return <g className="initial-arrow"><path d={`M ${Math.max(5,p.x-radius-31)} ${p.y} L ${p.x-radius-4} ${p.y}`} stroke="currentColor" fill="none" markerEnd="url(#arrowhead)"/><text x={Math.max(5,p.x-radius-31)} y={p.y-8} fontSize="7" fill="currentColor">START</text></g>; })()}
  </>;
}
