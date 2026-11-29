# RFC 0055: Add CI-driven npm release workflow (release.yml)

**Status:** Approved

## Summary

调研并（如可行）新增 `.github/workflows/release.yml`：由 CI（打 tag 触发）直接执行 npm 发布，作为"自动化发布"路径，和"本地手动 `pnpm release`（底层是 `qingniao` CLI）"并存，互不替代——`qingniao` 有严格的人工 consent gate，设计上就是给人在本地交互驱动的工具，不适合塞进无人值守的 CI 流程（见 Non-goals）。CI 路径直接调用 `npm publish`/`pnpm publish`，不经过 `qingniao`。

## Problem

现状核对（本次调研时核实）：
- `.github/workflows/` 下只有 `pull-request.yml`（跑单测/typecheck/build/lint/E2E），**没有任何 release/publish workflow**。
- 根 `package.json` 的 `"release": "qingniao"` 脚本是发布入口，但只能本地手动执行。
- `qingniao` 是一个有严格 consent gate 的 CLI（`--yes` 才会真正发布，从不自行授权），当前通过 `qingniao-release` skill 人工驱动。
- `@calenderjs/calendar` 等 9 个包已确认发布在 npm（`npm view` 能查到版本），发布流程本身是跑通的，只是全靠本地手动操作，没有 CI 自动化、没有发布审计记录、容易遗漏版本号同步。
- **已知缺口（实现阶段发现）**：`@calenderjs/vue` 从未真正发布到 npm——`npm view @calenderjs/vue` 返回 404，尽管 RFC-0046/0053 的验收记录都声称它已经和其它包一样发布。本 RFC 不单独修复这个历史缺口，但第一次真实 tag 发布会让它第一次真正发布（走"首次发布"分支，不是"已发布、跳过"分支），这是预期行为，不是本 RFC 引入的新问题。

## Goals

- 新增 `.github/workflows/release.yml`：push 符合 `v*.*.*` 的 git tag 时触发（用户已决定），CI runner 里直接跑 `npm publish`（不经过 `qingniao`），使用仓库 secret `NPM_TOKEN` 做鉴权。
- **版本号完全在本地确定，CI 只管发布（用户已决定）**：新增 `scripts/bump-release.mjs <version>`，本地跑这个脚本把所有可发布包的版本号改好、commit、打 `v<version>` tag、push——tag 本身就是 CI 发布的唯一触发信号，CI 不再读 tag 反向写版本号，也不需要任何"提交回 main"的机制，因为版本变更在打 tag 之前就已经是 `main`（或任意分支）历史的一部分了。
- 明确谁能触发发布：打 tag 本身需要仓库写权限，不是任意 PR 能做到的事；`release.yml` 不额外加环境保护规则（如需要可后续加，本 RFC 不预先设计未发生的风险）。
- 提供一个 `.claude/skills/npm-release` skill，封装"先看会发布什么 → 确认干净工作区 → 征得明确同意 → 跑脚本 → 盯着 workflow 结果"这套纪律，和 `qingniao-release` skill 的 consent 模型对齐，避免未来某次会话凭"PR 合并了"之类的信号就擅自发布。

## Non-goals

- **不在 CI 里调用 `qingniao`**——`qingniao` 的设计前提是"从不自行授权"，依赖人工在本地交互式输入 `--yes` 来确认发布，这个 consent gate 在无人值守的 CI 环境里没有意义（`--yes` 写死在 workflow 里等于绕过了 gate 本身的设计初衷）。CI 路径直接用 `npm publish`，`qingniao` 继续作为本地手动发布的工具存在，两条路径并存，互不替代、互不改动对方。
- 不改变 `qingniao` 本身的行为或配置语义——本 RFC 完全不碰 `qingniao.config.json`、`qingniao` CLI 本身。
- 不做自动语义化版本号推断（如 conventional-commits 自动 bump major/minor/patch）——版本号由 `bump-release.mjs` 的调用者手动指定，不自动推断。
- 不解决 CI secret 的具体申请/轮换流程——npm token 的创建、权限范围、存放位置（GitHub repo secret）由用户决定，本 RFC 只定义 workflow 怎么消费它。
- **CI 不写任何版本号、不开任何 PR、不 push 任何 commit**——这是最终设计（推翻了本 RFC 早期草稿里"CI 读 tag 写版本号再开 PR 提交回 main"的方案）：那个方案会撞上 `main` 的分支保护（PR + 5 项必过 CI check），直接 push 会被拒绝；而且版本写入和发布拆成两个系统（本地脚本 vs CI）比全部塞进 CI 更简单、更容易本地验证。CI 的职责收窄为"只管发布"。
- 不修复 `@calenderjs/vue` 历史上从未发布到 npm 的问题——这是已知缺口（见 Problem），本 RFC 的发布流程会在第一次真实使用时自然把它发布出去，不需要专门的修复步骤。

## Design

**触发方式（用户已决定）**：打 tag 触发——push 符合 `v*.*.*`（如 `v0.3.2`）格式的 git tag 时触发发布，不是 merge 到 main 自动触发、也不是纯手动 `workflow_dispatch`。**版本号在打 tag 之前就已经由本地脚本写好并提交，tag 只是发布信号，不是版本号来源**（这点是对本 RFC 早期草稿的推翻，早期设想是反过来——CI 读 tag 解析版本号——已证明会和分支保护冲突，弃用）。

涉及文件：

- `scripts/lib/publishable-packages.mjs`：共享的包发现逻辑。扫描 `packages/*`，筛出有 `publishConfig` 字段的目录，返回 `{dir, pkgPath, pkg}` 列表。`bump-release.mjs` 和 `publish-release.mjs` 都用它，不在两处各写一份包清单。
- `scripts/bump-release.mjs <version>`：本地运行的发布脚本。
  - 拒绝在工作区不干净时运行（`git status --porcelain` 非空就报错退出），避免把无关改动混进发布 commit。
  - 把 `<version>` 写入每个可发布包的 `package.json`。
  - `git add` 这些文件、`git commit`、`git tag v<version>`、`git push origin HEAD`、`git push origin v<version>`——提交和 tag 都推到调用时所在的分支（通常是 `main`），不单独开发布分支。
- `scripts/publish-release.mjs`：CI 侧运行的发布脚本（`release.yml` 调用）。对每个可发布包，先 `npm view <name>@<version>` 查是否已发布，已发布就跳过（对齐 `qingniao.config.json` 的 `skipExisting` 策略但不共享实现），否则 `npm publish --access public`。
- `.github/workflows/release.yml`：
  - `on.push.tags: ["v*.*.*"]` 触发，`permissions: contents: read`（不写任何东西，只读 checkout + 发布）。
  - Checkout（无需 `fetch-depth: 0`，不需要分支历史）、设置 Node 22/pnpm 10.27.0（对齐 `pull-request.yml`）、`pnpm install --frozen-lockfile`、`pnpm build`。
  - 用仓库 secret `NPM_TOKEN`（需要用户在 GitHub repo settings 里配置，本 RFC 不创建该 secret，只消费它）通过 `actions/setup-node` 的 `registry-url` + `NODE_AUTH_TOKEN` 环境变量认证。
  - 跑 `node scripts/publish-release.mjs` 完成实际发布，**不调用 `qingniao`**，不反向写版本号，不提交任何 commit，不开任何 PR。
  - 失败时让 workflow run 失败并保留日志，不静默吞掉错误。
- `.claude/skills/npm-release/SKILL.md`：封装"先看会发布什么 → 确认工作区干净 → 征得明确同意（必须指名版本号）→ 跑 `bump-release.mjs` → 盯 workflow 结果再汇报"这套流程纪律，参考 `qingniao-release` skill 的 consent 模型（从不自行授权，`bump-release.mjs` 本身没有 dry-run 模式，每次调用都是真实发布）。
- 不改动 `qingniao.config.json`、`package.json` 的 `release` 脚本本身——两条路径并存，不共享调用链路。

## Acceptance

- 调研结论明确记录：当前确实没有 release.yml，发布完全靠本地手动 `pnpm release`；且发现 `@calenderjs/vue` 历史上从未真正发布（见 Problem）。
- `.github/workflows/release.yml` 的 YAML 语法通过本地校验（`js-yaml` 解析成功）。
- `scripts/lib/publishable-packages.mjs` 的包发现逻辑本地验证：正确找出全部 10 个带 `publishConfig` 的包，名称/版本/路径准确。
- `scripts/bump-release.mjs` 的工作区脏检查逻辑经过代码审查（未实际运行该脚本——它会真实提交/打 tag/push，不能当测试跑）。
- `scripts/publish-release.mjs` 的"已发布跳过"分支经过真实验证：对 9 个已发布包正确判定并跳过；对 `@calenderjs/vue`（未发布）正确判定为需要发布，但本地没有 npm 登录凭证（`npm whoami` 返回 401），该分支在本地环境无法继续验证到底，留给真实 CI 环境（配好 `NPM_TOKEN` 后）验证。
- **未完成项，诚实记录**：本 RFC 关单前应该有一次真实的 tag 发布（本地跑 `bump-release.mjs` 打一个真实版本号，观察 `release.yml` 在 GitHub Actions 上真实跑一次，确认 9 个包跳过、`@calenderjs/vue` 首次成功发布），但这需要用户明确授权一次真实发布动作（而且需要 `NPM_TOKEN` secret 已配置），本次会话未执行这一步。不默认通过，留给用户决定何时执行第一次真实发布来完成这项验收。
- `NPM_TOKEN` secret 需要用户在仓库 Settings → Secrets 里配置，本 RFC 不创建该 secret；在该 secret 配置好之前，真正的 `npm publish` 步骤会失败，这是预期的、需要用户完成的前置条件，不是脚本或 workflow 本身的 bug。
