export interface RepoInfo {
  owner: string
  name: string
  fullName: string
  description: string
  url: string
  homepage?: string
  stars: number
  forks: number
  issues: number
  watchers: number
  license: string
  language: string
  topics: string[]
  createdAt: string
  updatedAt: string
  defaultBranch: string
  avatarUrl: string
}

export interface LanguageStat {
  name: string
  bytes: number
  percent: number
  color: string
}

export interface TreeItem {
  path: string
  type: 'blob' | 'tree'
  size?: number
}

export interface CategoryScore {
  name: string
  score: number
  detail: string
}

export interface Insight {
  title: string
  detail: string
  tone: 'positive' | 'warning' | 'info'
}

export interface AnalysisResult {
  repo: RepoInfo
  languages: LanguageStat[]
  tree: TreeItem[]
  categories: CategoryScore[]
  insights: Insight[]
  overallScore: number
  analyzedAt: string
  isDemo?: boolean
}
