import { useMemo, useState } from 'react'
import { Handle, MarkerType, Position, ReactFlow, type Edge, type Node, type NodeProps } from '@xyflow/react'
import '@xyflow/react/dist/base.css'
import type { Arch, ArchNode } from './arch'

type Data = ArchNode & { active: boolean }

const tone: Record<NonNullable<ArchNode['kind']> | 'default', string> = {
  source: 'border-line',
  core: 'border-accent/50',
  store: 'border-fg/40',
  alert: 'border-sky-400/60',
  default: 'border-line',
}

function ArchNodeView({ data }: NodeProps<Node<Data>>) {
  return (
    <div
      className={`rounded-lg border bg-surface px-3 py-2 font-mono text-[11px] shadow-sm transition ${tone[data.kind ?? 'default']} ${
        data.active ? 'ring-2 ring-accent/60' : 'hover:border-faint'
      }`}
    >
      <Handle type="target" position={Position.Left} className="!size-1.5 !min-w-0 !border-0 !bg-faint" />
      {data.label}
      <Handle type="source" position={Position.Right} className="!size-1.5 !min-w-0 !border-0 !bg-faint" />
    </div>
  )
}

const nodeTypes = { arch: ArchNodeView }

export default function ArchFlow({ arch }: { arch: Arch }) {
  const [active, setActive] = useState<string>(arch.nodes[0].id)
  const reduce = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  const nodes: Node<Data>[] = useMemo(
    () => arch.nodes.map((n) => ({ id: n.id, type: 'arch', position: { x: n.x, y: n.y }, data: { ...n, active: n.id === active } })),
    [arch, active],
  )
  const edges: Edge[] = useMemo(
    () =>
      arch.edges.map(([s, t, label]) => ({
        id: `${s}-${t}`,
        source: s,
        target: t,
        label,
        animated: !reduce,
        markerEnd: { type: MarkerType.ArrowClosed, width: 14, height: 14 },
        className: s === active || t === active ? 'is-hot' : '',
      })),
    [arch, active, reduce],
  )
  const current = arch.nodes.find((n) => n.id === active)!

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-bg">
      <div className="arch-flow h-[300px]" data-vaul-no-drag>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.15 }}
          nodesConnectable={false}
          zoomOnScroll={false}
          preventScrolling={false}
          minZoom={0.4}
          maxZoom={1.6}
          onNodeClick={(_, n) => setActive(n.id)}
        />
      </div>
      <div className="border-t border-line bg-surface px-4 py-3" aria-live="polite">
        <p className="font-mono text-[11px] text-accent">{current.label}</p>
        <p className="mt-1 text-sm leading-relaxed text-muted">{current.note}</p>
        <p className="mt-2 font-mono text-[10px] text-faint">click a node for detail · drag to rearrange · pinch or double-click to zoom</p>
      </div>
      <ul className="sr-only">
        {arch.nodes.map((n) => (
          <li key={n.id}>
            {n.label}: {n.note}
          </li>
        ))}
      </ul>
    </div>
  )
}
