import { useMemo, useState } from 'react'
import { Gauge, Timer } from 'lucide-react'
import { findMajorityTrace } from '../engine/majority'

export default function ComplexityLab() {
  const [size, setSize] = useState(128)
  const [measurement, setMeasurement] = useState<{ ms: number; runs: number } | null>(null)
  const [benchmarkSize, setBenchmarkSize] = useState(128)

  const curve = useMemo(() => {
    return [16, 32, 64, 128, 256, 512, 1024].map((n) => ({
      n,
      divide: n * Math.log2(n),
      linear: n,
    }))
  }, [])

  const maxValue = curve.at(-1)!.divide
  const selectedIndex = curve.findIndex((item) => item.n === size)
  const selectedPointX = 48 + selectedIndex * 108
  const selectedPointY = 236 - (curve[selectedIndex].divide / maxValue) * 196

  const runBenchmark = () => {
    const candidates = ['A', 'B', 'C', 'D']
    let seed = 123456789
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 2 ** 32
    }
    const data = Array.from({ length: benchmarkSize }, () => candidates[Math.floor(random() * candidates.length)])
    const runs = benchmarkSize <= 1024 ? 50 : 10
    for (let warmup = 0; warmup < 5; warmup += 1) findMajorityTrace(data)
    const started = performance.now()
    for (let run = 0; run < runs; run += 1) findMajorityTrace(data)
    const elapsed = performance.now() - started
    setMeasurement({ ms: elapsed / runs, runs })
  }

  return (
    <div className="page-section complexity-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Complexity lab</span>
          <h2>See the cost of recursion.</h2>
        </div>
      </div>

      <div className="complexity-grid">
        <div className="curve-card">
          <div className="card-heading">
            <div><span>Theoretical growth</span><small>normalized complexity curves</small></div>
            <label>
              Input size
              <select value={size} onChange={(event) => setSize(Number(event.target.value))}>
                {[16, 32, 64, 128, 256, 512, 1024].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
          </div>
          <div className="curve-chart" role="img" aria-label={`Normalized comparison of O(n) and O(n log n) growth through input size ${size}`}>
            <svg viewBox="0 0 720 280">
              {[0, 1, 2, 3, 4].map((tick) => (
                <line key={tick} x1="48" y1={40 + tick * 48} x2="696" y2={40 + tick * 48} className="chart-grid" />
              ))}
              <polyline
                points={curve.map((item, index) => `${48 + index * 108},${236 - (item.linear / maxValue) * 196}`).join(' ')}
                className="linear-line"
              />
              <polyline
                points={curve.map((item, index) => `${48 + index * 108},${236 - (item.divide / maxValue) * 196}`).join(' ')}
                className="divide-line"
              />
              {curve.map((item, index) => (
                <g key={item.n}>
                  <circle cx={48 + index * 108} cy={236 - (item.divide / maxValue) * 196} r="4" className="divide-point" />
                  <text x={48 + index * 108} y="258" textAnchor="middle" className="axis-label">{item.n}</text>
                </g>
              ))}
              <line x1={selectedPointX} y1="40" x2={selectedPointX} y2="236" className="selected-guide" />
              <circle cx={selectedPointX} cy={selectedPointY} r="7" className="selected-point" />
            </svg>
            <div className="chart-legend">
              <span><i className="divide" /> O(n log n) divide and conquer</span>
              <span><i className="linear" /> O(n) linear growth</span>
            </div>
            <div className="complexity-selection" role="status">
              At n = <strong>{size}</strong>, n log₂ n growth is approximately <strong>{Math.round(size * Math.log2(size)).toLocaleString()}</strong> normalized work units.
            </div>
          </div>
        </div>

        <aside className="complexity-aside">
          <div className="complexity-metric">
            <Gauge size={20} />
            <div><span>Time</span><strong>O(n log n)</strong></div>
          </div>
          <div className="complexity-metric">
            <LayersIcon />
            <div><span>Auxiliary space</span><strong>O(log n)</strong></div>
          </div>
          <p>
            Each level visits or counts a section across O(n) work, and a balanced tree has O(log n) levels.
            Candidate counting is repeated for disagreeing halves, so the reference remains O(n log n), not O(n²).
          </p>
          <div className="benchmark-panel">
            <label>
              Repeatable browser benchmark
              <select value={benchmarkSize} onChange={(event) => setBenchmarkSize(Number(event.target.value))}>
                {[128, 512, 1024, 4096].map((n) => <option key={n} value={n}>{n} votes</option>)}
              </select>
            </label>
            <button className="secondary-button" onClick={runBenchmark}><Timer size={16} /> Run benchmark</button>
            {measurement ? (
              <div className="benchmark-result">
                <strong>{measurement.ms.toFixed(3)} ms</strong>
                <span>average across {measurement.runs} runs</span>
                <small>Browser measurement only; it does not prove asymptotic complexity.</small>
              </div>
            ) : (
              <small>Uses deterministic repeated data and browser timing.</small>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}

function LayersIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="m12 3-9 5 9 5 9-5-9-5Z" /><path d="m3 12 9 5 9-5" /><path d="m3 16 9 5 9-5" />
    </svg>
  )
}
