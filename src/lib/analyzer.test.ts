import { describe, expect, it } from 'vitest'
import { mapLanguages, parseGitHubUrl, scoreRepository } from './analyzer'
import type { RepoInfo, TreeItem } from '../types'

describe('parseGitHubUrl', () => {
  it('parses a full GitHub URL', () => {
    expect(parseGitHubUrl('https://github.com/facebook/react')).toEqual({ owner: 'facebook', repo: 'react' })
  })
  it('parses shorthand and strips .git', () => {
    expect(parseGitHubUrl('openai/openai-node.git')).toEqual({ owner: 'openai', repo: 'openai-node' })
  })
  it('rejects non-GitHub URLs', () => {
    expect(parseGitHubUrl('https://example.com/a/b')).toBeNull()
  })
})

describe('mapLanguages', () => {
  it('sorts languages and calculates percentages', () => {
    const result = mapLanguages({ TypeScript: 750, CSS: 250 })
    expect(result[0]).toMatchObject({ name: 'TypeScript', percent: 75 })
    expect(result[1]).toMatchObject({ name: 'CSS', percent: 25 })
  })
})

describe('scoreRepository', () => {
  const repo: RepoInfo = {
    owner: 'test', name: 'quality', fullName: 'test/quality', description: 'A tested project',
    url: '', stars: 100, forks: 10, issues: 1, watchers: 5, license: 'MIT', language: 'TypeScript',
    topics: [], createdAt: '2024-01-01T00:00:00Z', updatedAt: new Date().toISOString(),
    defaultBranch: 'main', avatarUrl: '',
  }
  it('rewards documentation and engineering practices', () => {
    const tree: TreeItem[] = [
      { path: 'README.md', type: 'blob' }, { path: 'LICENSE', type: 'blob' },
      { path: 'CONTRIBUTING.md', type: 'blob' }, { path: '.github/workflows/ci.yml', type: 'blob' },
      { path: 'src/index.ts', type: 'blob' }, { path: 'src/index.test.ts', type: 'blob' },
      { path: 'Dockerfile', type: 'blob' }, { path: 'tsconfig.json', type: 'blob' },
    ]
    const result = scoreRepository(repo, tree)
    expect(result.categories.find(c => c.name === '文档完整度')?.score).toBeGreaterThanOrEqual(90)
    expect(result.categories.find(c => c.name === '工程规范')?.score).toBeGreaterThanOrEqual(80)
    expect(result.overall).toBeGreaterThan(70)
  })
})
