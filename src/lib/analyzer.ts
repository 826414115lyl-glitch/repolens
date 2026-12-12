import type { AnalysisResult, CategoryScore, Insight, LanguageStat, RepoInfo, TreeItem } from '../types'

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6', JavaScript: '#f1e05a', Python: '#3572A5', Java: '#b07219',
  Go: '#00ADD8', Rust: '#dea584', CSS: '#a855f7', HTML: '#e34c26', Vue: '#41b883',
  Shell: '#89e051', Ruby: '#701516', 'C++': '#f34b7d', C: '#555555', Swift: '#F05138',
}

export function parseGitHubUrl(input: string): { owner: string; repo: string } | null {
  const value = input.trim().replace(/\.git$/, '').replace(/\/$/, '')
  const shorthand = value.match(/^([\w.-]+)\/([\w.-]+)$/)
  if (shorthand) return { owner: shorthand[1], repo: shorthand[2] }

  try {
    const url = new URL(value)
    if (url.hostname !== 'github.com' && url.hostname !== 'www.github.com') return null
    const [owner, repo] = url.pathname.split('/').filter(Boolean)
    return owner && repo ? { owner, repo } : null
  } catch {
    return null
  }
}

export function mapLanguages(data: Record<string, number>): LanguageStat[] {
  const total = Object.values(data).reduce((sum, bytes) => sum + bytes, 0)
  return Object.entries(data)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, bytes]) => ({
      name, bytes,
      percent: total ? Math.round((bytes / total) * 1000) / 10 : 0,
      color: LANGUAGE_COLORS[name] ?? '#71717a',
    }))
}

const has = (tree: TreeItem[], pattern: RegExp) => tree.some(item => pattern.test(item.path))
const cap = (value: number) => Math.max(0, Math.min(100, Math.round(value)))

export function scoreRepository(repo: RepoInfo, tree: TreeItem[]): { categories: CategoryScore[]; insights: Insight[]; overall: number } {
  let docs = 38
  if (has(tree, /(^|\/)README(\.|$)/i)) docs += 28
  if (has(tree, /(^|\/)LICENSE(\.|$)/i)) docs += 15
  if (has(tree, /CONTRIBUTING\.md$/i)) docs += 12
  if (repo.description) docs += 7

  let engineering = 35
  if (has(tree, /(^|\/)test(s)?\/|\.(test|spec)\.[jt]sx?$/i)) engineering += 22
  if (has(tree, /\.github\/workflows\/.+\.ya?ml$/i)) engineering += 20
  if (has(tree, /Dockerfile|compose\.ya?ml$/i)) engineering += 13
  if (has(tree, /eslint|biome|prettier/i)) engineering += 10

  const fileCount = tree.filter(item => item.type === 'blob').length
  const rootFiles = tree.filter(item => item.type === 'blob' && !item.path.includes('/')).length
  let maintainability = 55
  if (has(tree, /(^|\/)src\//i)) maintainability += 15
  if (has(tree, /tsconfig\.json$/i)) maintainability += 12
  if (fileCount > 8) maintainability += 8
  if (rootFiles > 18) maintainability -= 12

  const ageDays = Math.max(1, (Date.now() - new Date(repo.updatedAt).getTime()) / 86_400_000)
  let community = 45 + Math.min(20, Math.log10(repo.stars + 1) * 7)
  community += ageDays < 30 ? 18 : ageDays < 180 ? 10 : 0
  if (repo.license !== '未声明') community += 10

  const categories = [
    { name: '文档完整度', score: cap(docs), detail: docs >= 80 ? '核心文档齐全，易于上手' : '建议补充项目与贡献文档' },
    { name: '工程规范', score: cap(engineering), detail: engineering >= 80 ? '测试与自动化流程完善' : '可加强测试、CI 与容器化' },
    { name: '可维护性', score: cap(maintainability), detail: maintainability >= 80 ? '结构清晰，类型约束良好' : '建议拆分模块并统一代码规范' },
    { name: '社区健康', score: cap(community), detail: community >= 80 ? '维护活跃，社区信号良好' : '可完善许可证并提高维护频率' },
  ]

  const insights: Insight[] = []
  if (engineering >= 80) insights.push({ title: '交付链路完整', detail: '仓库具备测试、自动化或容器化能力，工程成熟度较高。', tone: 'positive' })
  else insights.push({ title: '工程基建可提升', detail: '建议优先增加自动化测试与 GitHub Actions 持续集成。', tone: 'warning' })
  if (docs >= 80) insights.push({ title: '文档对新人友好', detail: '关键说明文件齐全，降低了理解和参与项目的门槛。', tone: 'positive' })
  else insights.push({ title: '补齐项目叙事', detail: 'README 可增加截图、快速开始、架构图和技术决策。', tone: 'warning' })
  insights.push({
    title: repo.license === '未声明' ? '缺少开源许可证' : `${repo.license} 开源许可`,
    detail: repo.license === '未声明' ? '未声明许可证会限制他人使用与贡献代码。' : '清晰的许可证让使用和贡献边界更加明确。',
    tone: repo.license === '未声明' ? 'warning' : 'info',
  })

  const overall = Math.round(categories.reduce((sum, item) => sum + item.score, 0) / categories.length)
  return { categories, insights, overall }
}

interface GitHubRepoResponse {
  owner: { login: string; avatar_url: string }; name: string; full_name: string; description: string | null
  html_url: string; homepage: string | null; stargazers_count: number; forks_count: number
  open_issues_count: number; watchers_count: number; license: { spdx_id: string; name: string } | null
  language: string | null; topics: string[]; created_at: string; updated_at: string; default_branch: string
}

async function githubFetch<T>(path: string): Promise<T> {
  const response = await fetch(`https://api.github.com${path}`, {
    headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2026-03-10' },
  })
  if (!response.ok) {
    if (response.status === 404) throw new Error('没有找到这个公开仓库，请检查地址是否正确。')
    if (response.status === 403) throw new Error('GitHub API 请求次数已达上限，请稍后再试。')
    throw new Error(`GitHub API 请求失败（${response.status}）`)
  }
  return response.json() as Promise<T>
}

export async function analyzeRepository(owner: string, name: string): Promise<AnalysisResult> {
  const raw = await githubFetch<GitHubRepoResponse>(`/repos/${owner}/${name}`)
  const [languageData, treeData] = await Promise.all([
    githubFetch<Record<string, number>>(`/repos/${owner}/${name}/languages`),
    githubFetch<{ tree: TreeItem[]; truncated: boolean }>(`/repos/${owner}/${name}/git/trees/${raw.default_branch}?recursive=1`),
  ])

  const repo: RepoInfo = {
    owner: raw.owner.login, name: raw.name, fullName: raw.full_name,
    description: raw.description ?? '该仓库暂未添加描述。', url: raw.html_url,
    homepage: raw.homepage ?? undefined, stars: raw.stargazers_count, forks: raw.forks_count,
    issues: raw.open_issues_count, watchers: raw.watchers_count,
    license: raw.license?.spdx_id || raw.license?.name || '未声明', language: raw.language ?? '未知',
    topics: raw.topics ?? [], createdAt: raw.created_at, updatedAt: raw.updated_at,
    defaultBranch: raw.default_branch, avatarUrl: raw.owner.avatar_url,
  }
  const tree = treeData.tree.slice(0, 5000)
  const scored = scoreRepository(repo, tree)
  return {
    repo, tree, languages: mapLanguages(languageData), categories: scored.categories,
    insights: scored.insights, overallScore: scored.overall, analyzedAt: new Date().toISOString(),
  }
}
