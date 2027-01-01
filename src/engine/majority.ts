import type {
  Candidate,
  CandidateStat,
  ExecutionTrace,
  RecursionNode,
  TraceEvent,
} from '../types'

const colors = ['#5B8DEF', '#A78BFA', '#34D6C3', '#F59E0B', '#F87171', '#38BDF8']

export function countVotes(votes: readonly Candidate[], low: number, high: number, candidate: Candidate): number {
  let count = 0
  for (let i = low; i <= high; i += 1) {
    if (votes[i] === candidate) count += 1
  }
  return count
}

export function bruteForceMajority(votes: readonly Candidate[]): Candidate | null {
  if (votes.length === 0) return null
  const threshold = votes.length / 2
  for (const candidate of new Set(votes)) {
    if (countVotes(votes, 0, votes.length - 1, candidate) > threshold) return candidate
  }
  return null
}

export function getStatistics(votes: readonly Candidate[]): CandidateStat[] {
  const counts = new Map<Candidate, number>()
  votes.forEach((vote) => counts.set(vote, (counts.get(vote) ?? 0) + 1))
  return [...counts.entries()]
    .map(([candidate, count], index) => ({
      candidate,
      count,
      percentage: votes.length === 0 ? 0 : (count / votes.length) * 100,
      color: colors[index % colors.length],
    }))
    .sort((a, b) => b.count - a.count)
}

export interface NodeLifecycle {
  enteredAt?: number
  returnedAt?: number
}

export function getNodeLifecycles(events: readonly TraceEvent[]): Map<string, NodeLifecycle> {
  const lifecycle = new Map<string, NodeLifecycle>()
  events.forEach((event, index) => {
    const node = lifecycle.get(event.nodeId) ?? {}
    if (event.kind === 'enter') node.enteredAt = index
    if (event.kind === 'candidate_returned' || event.kind === 'no_majority_returned') {
      node.returnedAt = index
    }
    lifecycle.set(event.nodeId, node)
  })
  return lifecycle
}

export function getNodeStatusAtStep(lifecycle: NodeLifecycle | undefined, step: number): 'pending' | 'active' | 'completed' {
  if (lifecycle?.enteredAt === undefined || step < lifecycle.enteredAt) return 'pending'
  if (lifecycle.returnedAt !== undefined && step >= lifecycle.returnedAt) return 'completed'
  return 'active'
}

export function findMajorityTrace(votes: Candidate[]): ExecutionTrace {
  if (votes.length === 0) {
    const event: TraceEvent = {
      id: 0,
      kind: 'final',
      nodeId: 'root',
      low: 0,
      high: -1,
      title: 'Empty input',
      detail: 'There are no votes to analyze.',
      result: null,
      codeLine: 28,
    }
    return { votes: [...votes], result: null, events: [event], tree: [], comparisons: 0, countOperations: 0 }
  }

  const events: TraceEvent[] = []
  const tree: RecursionNode[] = []
  let nextId = 0
  let nextNodeId = 0
  let comparisons = 0
  let countOperations = 0

  const emit = (event: Omit<TraceEvent, 'id'>) => {
    events.push({ id: nextId, ...event })
    nextId += 1
  }

  const find = (low: number, high: number, depth: number, parentId?: string, side?: 'left' | 'right'): Candidate | null => {
    const nodeId = `node-${nextNodeId}`
    nextNodeId += 1
    const node: RecursionNode = {
      id: nodeId,
      low,
      high,
      values: votes.slice(low, high + 1),
      status: 'active',
      result: null,
      depth,
    }
    tree.push(node)
    if (parentId) {
      const parent = tree.find((item) => item.id === parentId)
      if (parent && side) parent[side === 'left' ? 'leftId' : 'rightId'] = nodeId
    }

    emit({
      kind: 'enter',
      nodeId,
      low,
      high,
      title: `Entering node ${nodeId}`,
      detail: `Analyzing indices ${low}–${high}: [${node.values.join(', ')}].`,
      codeLine: 7,
    })

    if (low === high) {
      const candidate = votes[low]
      node.status = 'completed'
      node.result = candidate
      emit({
        kind: 'base',
        nodeId,
        low,
        high,
        title: 'Base case reached',
        detail: `The section contains one vote, so ${candidate} is the candidate.`,
        activeCandidate: candidate,
        result: candidate,
        codeLine: 9,
      })
      emit({
        kind: 'candidate_returned',
        nodeId,
        low,
        high,
        title: `Returned ${candidate}`,
        detail: `Node ${nodeId} returns ${candidate} to its parent.`,
        activeCandidate: candidate,
        result: candidate,
        codeLine: 10,
      })
      return candidate
    }

    const mid = Math.floor((low + high) / 2)
    emit({
      kind: 'divide',
      nodeId,
      low,
      high,
      mid,
      title: 'Dividing the section',
      detail: `Split [${low}, ${high}] at index ${mid} into [${low}, ${mid}] and [${mid + 1}, ${high}].`,
      codeLine: 12,
    })

    const leftCandidate = find(low, mid, depth + 1, nodeId, 'left')
    emit({
      kind: 'left_completed',
      nodeId,
      low,
      high,
      mid,
      title: 'Left recursion completed',
      detail: `The left section returned ${leftCandidate ?? 'no majority candidate'}.`,
      leftCandidate: leftCandidate ?? undefined,
      result: leftCandidate,
      codeLine: 13,
    })

    const rightCandidate = find(mid + 1, high, depth + 1, nodeId, 'right')
    emit({
      kind: 'right_completed',
      nodeId,
      low,
      high,
      mid,
      title: 'Right recursion completed',
      detail: `The right section returned ${rightCandidate ?? 'no majority candidate'}.`,
      rightCandidate: rightCandidate ?? undefined,
      result: rightCandidate,
      codeLine: 14,
    })

    comparisons += 1
    emit({
      kind: 'compare',
      nodeId,
      low,
      high,
      mid,
      title: 'Comparing candidates',
      detail: `Left candidate: ${leftCandidate ?? 'none'}; right candidate: ${rightCandidate ?? 'none'}.`,
      leftCandidate: leftCandidate ?? undefined,
      rightCandidate: rightCandidate ?? undefined,
      codeLine: 16,
    })

    if (leftCandidate !== null && leftCandidate === rightCandidate) {
      node.status = 'completed'
      node.result = leftCandidate
      emit({
        kind: 'candidate_returned',
        nodeId,
        low,
        high,
        mid,
        title: `Both halves agree: ${leftCandidate}`,
        detail: `${leftCandidate} is returned without a cross-half recount.`,
        activeCandidate: leftCandidate,
        result: leftCandidate,
        codeLine: 17,
      })
      return leftCandidate
    }

    const segmentSize = high - low + 1
    const threshold = Math.floor(segmentSize / 2)
    const leftCount = leftCandidate === null ? 0 : countVotes(votes, low, high, leftCandidate)
    const rightCount = rightCandidate === null ? 0 : countVotes(votes, low, high, rightCandidate)
    countOperations += Number(leftCandidate !== null) + Number(rightCandidate !== null)
    node.leftCount = leftCount
    node.rightCount = rightCount
    node.threshold = threshold

    emit({
      kind: 'count_started',
      nodeId,
      low,
      high,
      mid,
      title: 'Counting candidates across the section',
      detail: `Both candidates are verified within the full range [${low}, ${high}].`,
      leftCandidate: leftCandidate ?? undefined,
      rightCandidate: rightCandidate ?? undefined,
      leftCount,
      rightCount,
      threshold,
      codeLine: 21,
    })
    emit({
      kind: 'counts_obtained',
      nodeId,
      low,
      high,
      mid,
      title: 'Candidate counts obtained',
      detail: `${leftCandidate ?? 'none'}: ${leftCount}; ${rightCandidate ?? 'none'}: ${rightCount}. Majority requires more than ${threshold}.`,
      leftCandidate: leftCandidate ?? undefined,
      rightCandidate: rightCandidate ?? undefined,
      leftCount,
      rightCount,
      threshold,
      codeLine: 22,
    })

    let result: Candidate | null = null
    if (leftCandidate !== null && leftCount > threshold) result = leftCandidate
    else if (rightCandidate !== null && rightCount > threshold) result = rightCandidate

    node.status = 'completed'
    node.result = result
    emit({
      kind: 'threshold_checked',
      nodeId,
      low,
      high,
      mid,
      title: 'Majority threshold checked',
      detail: `A candidate must have count > ${threshold} (strictly more than half of ${segmentSize}).`,
      leftCandidate: leftCandidate ?? undefined,
      rightCandidate: rightCandidate ?? undefined,
      leftCount,
      rightCount,
      threshold,
      result,
      codeLine: 24,
    })

    if (result === null) {
      emit({
        kind: 'no_majority_returned',
        nodeId,
        low,
        high,
        mid,
        title: 'No majority returned',
        detail: `Neither candidate is present more than ${threshold} times in this section.`,
        leftCandidate: leftCandidate ?? undefined,
        rightCandidate: rightCandidate ?? undefined,
        leftCount,
        rightCount,
        threshold,
        result: null,
        codeLine: 30,
      })
    } else {
      emit({
        kind: 'candidate_returned',
        nodeId,
        low,
        high,
        mid,
        title: `Returned ${result}`,
        detail: `${result} exceeded the strict majority threshold and is propagated upward.`,
        activeCandidate: result,
        leftCandidate: leftCandidate ?? undefined,
        rightCandidate: rightCandidate ?? undefined,
        leftCount,
        rightCount,
        threshold,
        result,
        codeLine: 25,
      })
    }
    return result
  }

  const result = find(0, votes.length - 1, 0)
  emit({
    kind: 'final',
    nodeId: 'node-0',
    low: 0,
    high: votes.length - 1,
    title: result !== null ? `Majority candidate: ${result}` : 'No majority candidate',
    detail: result !== null
      ? `${result} received a strict majority of the complete vote array.`
      : 'No candidate received strictly more than half of the complete vote array.',
    result,
    codeLine: 28,
  })
  return { votes: [...votes], result, events, tree, comparisons, countOperations }
}
