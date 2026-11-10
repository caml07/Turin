import { useRef, useState } from 'react';
import type { MouseEvent, PointerEvent } from 'react';
import type { Machine } from '@turin/core';

export type NodePosition = { x: number; y: number };

type GraphProps = {
  machine: Machine;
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
  const rect = svg.getBoundingClientRect();
  if (!rect.width || !rect.height) return { x: WIDTH / 2, y: HEIGHT / 2 };
  return {
    x: Math.max(20, Math.min(WIDTH - 20, (event.clientX - rect.left) * WIDTH / rect.width)),
    y: Math.max(20, Math.min(HEIGHT - 20, (event.clientY - rect.top) * HEIGHT / rect.height))
  };
}

export function StateGraph({
  machine, state, selected, editable, positions,
  onSelect, onAddState, onMoveState, onConnect, onDeleteState, onMarkAccept
}: GraphProps) {
  const count = machine.states.length;
  const radius = count > 12 ? 16 : count > 8 ? 22 : 30;
  const centers = new Map(machine.states.map((name, index) => {
    const a = (index / count) * 2 * Math.PI - Math.PI / 2;
    const point = positions[name] ?? { x: 240 + Math.cos(a) * 155, y: 144 + Math.sin(a) * 91 };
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
    viewBox="0 0 480 288"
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
    <rect data-testid="graph-background" width="480" height="288" fill="transparent" onDoubleClick={event => {
      if (editable) onAddState(coordinates(event, event.currentTarget.ownerSVGElement!));
    }} />
    {machine.transitions.map((t, index) => {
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
    {machine.states.map(name => {
      const p = centers.get(name)!;
      const active = name === state;
      const special = name === machine.acceptState || name === machine.rejectState;
      return <g key={name}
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
        {active && <circle cx={p.x} cy={p.y + radius + 8} r={3} fill="currentColor"/>}
      </g>;
    })}
  </svg>;
}
