import { ArrowRight, Braces, ChartNoAxesColumn, Network, Play, RotateCcw } from 'lucide-react'
import { findMajorityTrace, getStatistics } from '../engine/majority'

interface HomeProps {
  navigate: (id: string) => void
}

export default function Home({ navigate }: HomeProps) {
  const preview = ['A', 'B', 'A', 'A', 'C', 'A', 'A']
  const previewTrace = findMajorityTrace(preview)
  const winnerVotes = previewTrace.result
    ? getStatistics(preview).find((stat) => stat.candidate === previewTrace.result)?.count ?? 0
    : 0
  const winnerPercent = preview.length === 0 ? 0 : (winnerVotes / preview.length) * 100
  const rootNode = previewTrace.tree[0]
  const previewChildren = [
    previewTrace.tree.find((node) => node.id === rootNode?.leftId),
    previewTrace.tree.find((node) => node.id === rootNode?.rightId),
  ].filter((node) => node !== undefined)

  return (
    <div className="home-hero">
      <div className="hero-copy">
        <div className="status-pill"><span /> Interactive algorithm laboratory</div>
        <h1>Every vote has a story.<br /><em>Watch the algorithm find it.</em></h1>
        <p>
          Explore strict majority detection through real divide-and-conquer execution,
          step-by-step traces, and a live recursion tree.
        </p>
        <div className="hero-actions">
          <button className="primary-button" onClick={() => navigate('simulator')}>
            <Play size={17} fill="currentColor" /> Start simulation
          </button>
          <button className="secondary-button" onClick={() => navigate('algorithm')}>
            <Braces size={17} /> Explore algorithm
          </button>
        </div>
        <div className="hero-metrics">
          <div><strong>O(n log n)</strong><span>Time complexity</span></div>
          <div><strong>O(log n)</strong><span>Recursion space</span></div>
          <div><strong>7</strong><span>Example votes</span></div>
        </div>
      </div>

      <div className="hero-workbench" aria-label="Animated sample vote analysis preview">
        <div className="workbench-bar">
          <div><span className="window-dot red" /><span className="window-dot amber" /><span className="window-dot green" /></div>
          <span>live-analysis</span>
          <RotateCcw size={14} />
        </div>
        <div className="workbench-body">
          <div className="preview-header">
            <div>
              <span>Election sample</span>
              <strong>Majority candidate</strong>
            </div>
            <span className="verified-badge">{previewTrace.result ?? 'No majority'} · {winnerVotes} votes</span>
          </div>
          <div className="preview-array">
            {preview.map((vote, index) => (
              <div key={`${vote}-${index}`} className={index > 1 && index < 5 ? 'preview-cell active' : 'preview-cell'}>
                <span>{index}</span>
                <strong>{vote}</strong>
              </div>
            ))}
          </div>
          <div className="preview-tree" aria-label="Simplified recursion preview">
            <div className="preview-node root"><span>node-0</span><strong>{previewTrace.result ?? 'none'}</strong></div>
            <div className="preview-connector">
              <i /><i />
            </div>
            <div className="preview-children">
              {previewChildren.map((node) => (
                <div className="preview-node" key={node.id}>
                  <span>{node.id}</span><strong>{node.result ?? 'none'} · {node.values.join(' ')}</strong>
                </div>
              ))}
            </div>
          </div>
          <div className="preview-status">
            <span><i /> Algorithm complete</span>
            <strong>{winnerVotes} / {preview.length} votes <ArrowRight size={14} /> {winnerPercent.toFixed(1)}%</strong>
          </div>
        </div>
      </div>

      <div className="feature-strip">
        <button onClick={() => navigate('simulator')}>
          <ChartNoAxesColumn size={20} /><span><strong>Live statistics</strong><small>Actual vote distributions</small></span>
          <ArrowRight size={16} />
        </button>
        <button onClick={() => navigate('tree')}>
          <Network size={20} /><span><strong>Recursion tree</strong><small>Every call, in context</small></span>
          <ArrowRight size={16} />
        </button>
        <button onClick={() => navigate('algorithm')}>
          <Braces size={20} /><span><strong>Code explorer</strong><small>Python and TypeScript</small></span>
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  )
}
