import { useState } from 'react'
import { ArrowRight, Braces, Copy, Layers3, Split, Terminal } from 'lucide-react'
import CodeExplorer from './CodeExplorer'

const pythonSource = `def count_votes(votes, low, high, candidate):
    count = 0
    for i in range(low, high + 1):
        if votes[i] == candidate:
            count = count + 1
    return count

def find_majority(votes, low, high):
    if low == high:
        return votes[low]

    mid = (low + high) // 2
    left = find_majority(votes, low, mid)
    right = find_majority(votes, mid + 1, high)

    if left == right:
        return left

    total = high - low + 1
    left_count = count_votes(votes, low, high, left)
    right_count = count_votes(votes, low, high, right)

    if left_count > total // 2:
        return left
    if right_count > total // 2:
        return right
    return None`

const tsSource = `export function findMajority(votes: Candidate[]) {
  function find(low: number, high: number): Candidate | null {
    if (low === high) return votes[low]

    const mid = Math.floor((low + high) / 2)
    const left = find(low, mid)
    const right = find(mid + 1, high)

    if (left !== null && left === right) return left

    const threshold = Math.floor((high - low + 1) / 2)
    const leftCount = left === null ? 0 : countVotes(votes, low, high, left)
    const rightCount = right === null ? 0 : countVotes(votes, low, high, right)

    if (left !== null && leftCount > threshold) return left
    if (right !== null && rightCount > threshold) return right
    return null
  }
  return votes.length === 0 ? null : find(0, votes.length - 1)
}`

export default function AlgorithmLab() {
  const [language, setLanguage] = useState<'python' | 'typescript'>('python')

  const copyCode = async () => {
    await navigator.clipboard.writeText(language === 'python' ? pythonSource : tsSource)
  }

  return (
    <div className="page-section algorithm-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Algorithm lab</span>
          <h2>Understand the divide.</h2>
        </div>
      </div>

      <div className="concept-grid">
        <article>
          <div className="concept-icon"><Layers3 size={19} /></div>
          <span>01 · Base case</span>
          <h3>One vote is decisive locally</h3>
          <p>When a section contains one element, that candidate is its local result. Recursion ends and the candidate travels upward.</p>
        </article>
        <article>
          <div className="concept-icon"><Split size={19} /></div>
          <span>02 · Divide</span>
          <h3>Split until simple</h3>
          <p>The midpoint separates balanced left and right sections. Odd-sized sections leave one extra vote on the right or left by design.</p>
        </article>
        <article>
          <div className="concept-icon"><ArrowRight size={19} /></div>
          <span>03 · Verify</span>
          <h3>Agreement is not enough</h3>
          <p>When halves disagree, count both candidates across the combined section. A valid result is strictly greater than half.</p>
        </article>
      </div>

      <div className="code-layout">
        <div className="code-panel">
          <div className="code-toolbar">
            <div className="code-tabs">
              <button className={language === 'python' ? 'active' : ''} onClick={() => setLanguage('python')}>
                <Terminal size={15} /> Python
              </button>
              <button className={language === 'typescript' ? 'active' : ''} onClick={() => setLanguage('typescript')}>
                <Braces size={15} /> TypeScript
              </button>
            </div>
            <button className="icon-button compact" onClick={copyCode} title="Copy source"><Copy size={15} /></button>
          </div>
          <pre aria-label={`${language} implementation`}><code>{language === 'python' ? pythonSource : tsSource}</code></pre>
        </div>
        <aside className="learning-panel">
          <span className="field-label">Line-by-line guide</span>
          <ol>
            <li><strong>Divide</strong><span>Find the midpoint and recurse over both halves.</span></li>
            <li><strong>Conquer</strong><span>Receive one candidate from each recursive result.</span></li>
            <li><strong>Compare</strong><span>If the candidates match, return that candidate.</span></li>
            <li><strong>Verify</strong><span>Count both candidates across the current section.</span></li>
            <li><strong>Propagate</strong><span>Return the strict majority or null.</span></li>
          </ol>
          <div className="pseudo-block">
            <span>Pseudocode</span>
            <code>if section.length == 1<br />&nbsp;&nbsp;return section[0]<br />left = solve(left_half)<br />right = solve(right_half)<br />return verify(left, right)</code>
          </div>
        </aside>
      </div>
      <CodeExplorer />
    </div>
  )
}
