import { useEffect, useMemo, useState } from 'react'
import { Maximize2, Minus, Plus, RotateCcw } from 'lucide-react'
import { findMajorityTrace } from '../engine/majority'
import type { ExecutionTrace, RecursionNode } from '../types'

export default function RecursionTree() {
  const [trace, setTrace] = useState<ExecutionTrace>(() => {
    const saved = localStorage.getItem('majorityvote-last-trace')
    return saved ? JSON.parse(saved) as ExecutionTrace : findMajorityTrace(['A', 'B', 'A', 'A', 'C', 'A', 'A'])
  })
  const [activeStep, setActiveStep] = useState(0)
  const [selectedId, setSelectedId] = useState<string>('node-0')
  const [zoom, setZoom] = useState(1)

  useEffect(() => {
    const onTrace = (event: Event) => setTrace((event as CustomEvent<ExecutionTrace>).detail)
    const onStep = (event: Event) => setActiveStep((event as CustomEvent<number>).detail)
    window.addEventListener('majorityvote:trace', onTrace)
    window.addEventListener('majorityvote:step', onStep)
    return () => {
      window.removeEventListener('majorityvote:trace', onTrace)
      window.removeEventListener('majorityvote:step', onStep)
    }
  }, [])

  const activeEvent = trace.events[Math.min(activeStep, trace.events.length - 1)]
  const activeNodeId = activeEvent?.nodeId ?? 'node-0'
  const selected = trace.tree.find((node) => node.id === selectedId) ?? trace.tree[0]
  const height = useMemo(() => Math.max(300, (Math.max(...trace.tree.map((node) => node.depth), 0) + 1) * 112), [trace.tree])

  const position = (node: RecursionNode) => {
    const sectionWidth = 920 / Math.max(1, trace.votes.length)
    return {
      x: 40 + (node.low + node.high + 1) / 2 * sectionWidth,
      y: 56 + node.depth * 112,
    }
  }

  const eventStatus = (node: RecursionNode) => {
    if (node.id === activeNodeId) return 'active'
    if (node.status === 'completed') return 'completed'
    return 'pending'
  }

  return (
    <div className="page-section tree-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Execution structure</span>
          <h2>Trace the recursion tree.</h2>
        </div>
        <div className="tree-controls" aria-label="Tree view controls">
          <button onClick={() => setZoom((value) => Math.max(0.65, value - 0.15))} title="Zoom out"><Minus size={15} /></button>
          <span>{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom((value) => Math.min(1.6, value + 0.15))} title="Zoom in"><Plus size={15} /></button>
          <button onClick={() => setZoom(1)} title="Fit to screen"><Maximize2 size={15} /></button>
          <button onClick={() => setSelectedId('node-0')} title="Reset selection"><RotateCcw size={15} /></button>
        </div>
      </div>

      <div className="tree-grid">
        <div className="tree-canvas" role="img" aria-label="Interactive divide-and-conquer recursion tree">
          {trace.tree.length === 0 ? (
            <div className="empty-state">Run a simulation to generate the recursion tree.</div>
          ) : (
            <div className="tree-scroll">
              <svg
                viewBox={`0 0 1000 ${height}`}
                style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
              >
                {trace.tree.map((node) => {
                  if (!node.leftId && !node.rightId) return null
                  const start = position(node)
                  return (
                    <g key={`edges-${node.id}`}>
                      {node.leftId && (() => {
                        const child = trace.tree.find((item) => item.id === node.leftId)!
                        const end = position(child)
                        return <line x1={start.x} y1={start.y + 32} x2={end.x} y2={end.y - 32} className="tree-edge" />
                      })()}
                      {node.rightId && (() => {
                        const child = trace.tree.find((item) => item.id === node.rightId)!
                        const end = position(child)
                        return <line x1={start.x} y1={start.y + 32} x2={end.x} y2={end.y - 32} className="tree-edge" />
                      })()}
                    </g>
                  )
                })}
                {trace.tree.map((node) => {
                  const point = position(node)
                  const status = eventStatus(node)
                  return (
                    <g
                      key={node.id}
                      className={`tree-node ${status} ${selected?.id === node.id ? 'selected' : ''}`}
                      transform={`translate(${point.x - 62} ${point.y - 32})`}
                      onClick={() => setSelectedId(node.id)}
                      tabIndex={0}
                      role="button"
                      aria-label={`Inspect ${node.id}, range ${node.low} to ${node.high}`}
                      onKeyDown={(event) => event.key === 'Enter' && setSelectedId(node.id)}
                    >
                      <rect width="124" height="64" rx="8" />
                      <text x="12" y="20" className="node-id">{node.id}</text>
                      <text x="112" y="20" textAnchor="end" className="node-range">[{node.low}–{node.high}]</text>
                      <text x="12" y="42" className="node-values">{node.values.join(' ')}</text>
                      {node.result && <text x="112" y="42" textAnchor="end" className="node-result">→ {node.result}</text>}
                    </g>
                  )
                })}
              </svg>
            </div>
          )}
        </div>

        {selected && (
          <aside className="node-inspector">
            <span className="field-label">Node inspector</span>
            <h3>{selected.id}</h3>
            <dl>
              <div><dt>Range</dt><dd>[{selected.low}, {selected.high}]</dd></div>
              <div><dt>Values</dt><dd>{selected.values.join(', ')}</dd></div>
              <div><dt>Depth</dt><dd>{selected.depth}</dd></div>
              <div><dt>Returned</dt><dd>{selected.result ?? 'No majority'}</dd></div>
              {selected.threshold !== undefined && (
                <>
                  <div><dt>Left count</dt><dd>{selected.leftCount}</dd></div>
                  <div><dt>Right count</dt><dd>{selected.rightCount}</dd></div>
                  <div><dt>Threshold</dt><dd>&gt; {selected.threshold}</dd></div>
                </>
              )}
            </dl>
            <div className={`node-status ${eventStatus(selected)}`}>{eventStatus(selected)}</div>
          </aside>
        )}
      </div>
    </div>
  )
}
