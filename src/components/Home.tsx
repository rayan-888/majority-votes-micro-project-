import { ArrowRight, Braces, ChartNoAxesColumn, Network, Play, RotateCcw } from 'lucide-react'

interface HomeProps {
  navigate: (id: string) => void
}

export default function Home({ navigate }: HomeProps) {
  const preview = ['A', 'B', 'A', 'A', 'C', 'A', 'A']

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
            <span className="verified-badge">A · 4 votes</span>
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
            <div className="preview-node root"><span>node-0</span><strong>A</strong></div>
            <div className="preview-connector">
              <i /><i />
            </div>
            <div className="preview-children">
              <div className="preview-node"><span>node-1</span><strong>A / B</strong></div>
              <div className="preview-node"><span>node-2</span><strong>A / C</strong></div>
            </div>
          </div>
          <div className="preview-status">
            <span><i /> Algorithm complete</span>
            <strong>4 / 7 votes <ArrowRight size={14} /> 57.1%</strong>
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
