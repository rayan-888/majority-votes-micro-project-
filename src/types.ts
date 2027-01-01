export type Candidate = string

export type EventKind =
  | 'enter'
  | 'divide'
  | 'base'
  | 'left_completed'
  | 'right_completed'
  | 'compare'
  | 'count_started'
  | 'counts_obtained'
  | 'threshold_checked'
  | 'candidate_returned'
  | 'no_majority_returned'
  | 'final'

export interface RecursionNode {
  id: string
  low: number
  high: number
  values: Candidate[]
  leftId?: string
  rightId?: string
  status: 'pending' | 'active' | 'completed'
  result: Candidate | null
  leftCount?: number
  rightCount?: number
  threshold?: number
  depth: number
}

export interface TraceEvent {
  id: number
  kind: EventKind
  nodeId: string
  low: number
  high: number
  mid?: number
  title: string
  detail: string
  activeCandidate?: Candidate
  leftCandidate?: Candidate
  rightCandidate?: Candidate
  leftCount?: number
  rightCount?: number
  threshold?: number
  result?: Candidate | null
  codeLine: number
}

export interface ExecutionTrace {
  votes: Candidate[]
  result: Candidate | null
  events: TraceEvent[]
  tree: RecursionNode[]
  comparisons: number
  countOperations: number
}

export interface CandidateStat {
  candidate: Candidate
  count: number
  percentage: number
  color: string
}
