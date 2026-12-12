# RepoLens

> Understand any public GitHub repository in under a minute.

**[Try the live demo →](https://826414115lyl-glitch.github.io/repolens/)**

RepoLens turns public repository metadata into an approachable engineering report: language distribution, repository structure, quality scores, and concrete improvement suggestions. It works without login or API keys and includes an offline demo report.

## Why this project

Developers evaluating an unfamiliar repository often jump between the README, file tree, language stats, workflows, and community settings. RepoLens collects those signals into one focused view and explains what they mean.

### Highlights

- Analyze any public GitHub repository from a URL or `owner/repo` shorthand
- Score documentation, engineering practices, maintainability, and community health
- Inspect language distribution and up to 5,000 tree entries
- Export a portable Markdown report
- Use the built-in demo when the GitHub API is unavailable
- Responsive, accessible interface with no account or backend required
- Tested analysis rules, automated CI, and production Docker image

## Quick start

Requirements: Node.js 22+ and pnpm 11+.

```bash
pnpm install
pnpm dev
```

Open `http://localhost:5173` and enter a public GitHub repository.

## Architecture

```mermaid
flowchart LR
  U["Repository URL"] --> P["URL parser"]
  P --> G["GitHub REST API"]
  G --> M["Metadata + languages + tree"]
  M --> A["Rule-based analyzer"]
  A --> D["Interactive dashboard"]
  D --> E["Markdown export"]
```

All processing happens in the browser. RepoLens requests only public repository resources and does not send repository data to a custom server.

## Scoring model

The overall score is the equal-weighted average of four explainable categories:

| Category | Signals |
| --- | --- |
| Documentation | README, license, contributing guide, repository description |
| Engineering | Tests, GitHub Actions, Docker, lint/format configuration |
| Maintainability | Source layout, TypeScript configuration, repository organization |
| Community health | License, recent activity, stars |

Scores are directional engineering signals, not a claim about code correctness or security. See [`src/lib/analyzer.ts`](src/lib/analyzer.ts) for the complete rules.

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm test` | Run unit tests |
| `pnpm lint` | Run ESLint |
| `pnpm build` | Type-check and build for production |
| `pnpm preview` | Preview the production build |

## Docker

```bash
docker build -t repolens .
docker run --rm -p 8080:80 repolens
```

Then visit `http://localhost:8080`.

## Deployment

The generated `dist` directory is static and can be deployed to Vercel, Netlify, Cloudflare Pages, or GitHub Pages. Build with `pnpm build` and publish `dist`.

## API limits and privacy

GitHub allows public repository endpoints to be used without authentication, but unauthenticated requests have a lower rate limit. RepoLens shows a clear message when the limit is reached. It never stores code or asks for a GitHub token.

## Roadmap

- [ ] Shareable, immutable report links
- [ ] Dependency and security posture overview
- [ ] Repository comparison mode
- [ ] Optional authenticated requests for higher rate limits
- [ ] Internationalized English interface

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting a change.

## License

[MIT](LICENSE)
