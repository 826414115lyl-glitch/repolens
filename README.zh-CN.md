# RepoLens

RepoLens 是一个无需登录、无需密钥的 GitHub 公开仓库分析工具。输入仓库地址，即可获得语言分布、项目结构、四维工程评分与可执行的优化建议。

**[在线体验 →](https://826414115lyl-glitch.github.io/repolens/)**

## 本地运行

```bash
pnpm install
pnpm dev
```

生产构建与检查：

```bash
pnpm lint
pnpm test
pnpm build
```

## 技术亮点

- React + TypeScript + Vite 的现代前端架构
- GitHub REST API 并行数据获取与错误处理
- 可解释、可测试的规则评分引擎
- 响应式仪表盘与 Markdown 报告导出
- Vitest 单元测试、GitHub Actions 持续集成
- 多阶段 Docker 构建与 Nginx 静态部署

详细架构、评分规则、部署方式和路线图请查看 [英文 README](README.md)。
