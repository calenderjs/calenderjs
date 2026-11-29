# RFC 0054: Add root CONTRIBUTING.md, LICENSE, CODE_OF_CONDUCT.md, CHANGELOG.md

**Status:** Implemented

## Summary

新增四个仓库根级标准治理文件：`LICENSE`、`CONTRIBUTING.md`、`CODE_OF_CONDUCT.md`、`CHANGELOG.md`。这些是纯文档，不涉及可执行代码；本 RFC 按 AGENTS.md "纯文档 RFC 须说明测试与覆盖率为何不适用" 的要求，在 Acceptance 里直接说明。

## Problem

仓库目前没有 `LICENSE`（`package.json` 也没有 `license` 字段）、没有 `CONTRIBUTING.md`、没有 `CODE_OF_CONDUCT.md`、没有 `CHANGELOG.md`。`skills/calenderjs-usage/`（RFC-0028）已经为了满足 Skillify 打包约定单独放了一份 MIT LICENSE，但那只覆盖 skill 目录，不代表整个仓库的授权状态——对外部贡献者/消费者来说，仓库本身的授权、贡献流程、行为准则、版本历史目前都是空白。

## Goals

- 根目录新增 `LICENSE`：MIT（对齐 `skills/calenderjs-usage/LICENSE` 已经做出的选择，保持仓库内一致）。
- 根目录新增 `CONTRIBUTING.md`：说明本仓的 pnpm-only、RFC 驱动开发流程（引用 AGENTS.md 作为权威来源，不重复其内容）、PR 规范、测试/lint 要求。
- 根目录新增 `CODE_OF_CONDUCT.md`：采用 Contributor Covenant 2.1（开源项目的事实标准模板）。
- 根目录新增 `CHANGELOG.md`：遵循 [Keep a Changelog](https://keepachangelog.com/) 格式，初始状态记录当前版本号（`package.json` 的 `0.3.1`）为起点，不回溯重建完整历史。
- `package.json` 的 `license` 字段补上 `"MIT"`，和新增的 `LICENSE` 文件保持一致。

## Non-goals

- 不回溯重建 CHANGELOG 的完整历史条目（从第一次提交到现在的每个版本）——只建立格式和起点，后续版本按 Keep a Changelog 规范增量维护。
- 不改变现有 AGENTS.md 的内容或权威地位——CONTRIBUTING.md 引用它，不重写它。
- 不处理 npm 包级别的 `license`/`LICENSE` 字段差异（`packages/*` 各子包如果需要同步 license 字段，属于存量债务，可另开 RFC）。
- 不做法律审查或替代法务意见——MIT 和 Contributor Covenant 都是业界常见默认选择；如果用户有不同授权需求，需要用户明确决定。

## Design

涉及文件：

- `LICENSE`：标准 MIT License 文本，版权年份 2026，持有者 "CalenderJS Contributors"（和 `skills/calenderjs-usage/LICENSE` 用的措辞一致）。
- `CONTRIBUTING.md`：开发环境设置（pnpm、Node 版本要求，抄 AGENTS.md 的"项目开发规范"一节）、RFC 驱动开发流程概述（详细规则链接到 AGENTS.md，不重复）、提交 PR 前的检查清单（test/lint/typecheck/validate:docs）、commit message 风格（本次会话的提交已经在用 Conventional Commits 风格，建议延续）。
- `CODE_OF_CONDUCT.md`：Contributor Covenant 2.1 标准文本，联系方式占位处明确标注"待维护者补充"，不虚构一个邮箱。
- `CHANGELOG.md`：Keep a Changelog 格式骨架，`## [Unreleased]` 下留空，`## [0.3.1]` 作为当前版本的起点（不细化更早版本）。
- `package.json`：加 `"license": "MIT"` 字段。

## Acceptance

- 四个文件均存在于仓库根目录，内容不是空壳模板（每个文件有仓库特定信息：项目名、pnpm 命令、AGENTS.md 链接等），CODE_OF_CONDUCT.md 的联系方式占位处明确标注"待维护者补充"。
- `package.json` 的 `license` 字段与根 `LICENSE` 文件一致。
- 纯文档改动，不涉及可执行代码：按 AGENTS.md 规则，本 RFC 的单测通过率、E2E 场景、代码覆盖率均不适用（无生产代码变更）。验证方式是人工检查四个文件内容准确、链接可解析。
- `pnpm validate:docs` 通过（确认新文件不破坏现有链接校验）。
- 关单前：人工通读四个文件一遍，确认没有占位符文字（如 "TODO"、"Lorem ipsum"）残留。

## 验收记录（实际跑过，非代码推断）

- `LICENSE`、`CONTRIBUTING.md`、`CODE_OF_CONDUCT.md`、`CHANGELOG.md` 均已创建于仓库根目录；`grep -ln "TODO\|Lorem ipsum\|lorem ipsum"` 对四个文件跑过，无匹配。
- `package.json` 已加 `"license": "MIT"`，与根 `LICENSE` 一致。
- `pnpm validate:docs` 通过。
- `CODE_OF_CONDUCT.md` 的 Enforcement 一节明确标注"pending — maintainers have not yet published a reporting contact"，未虚构联系方式。
- 纯文档改动，无生产代码变更，单测/E2E/覆盖率不适用。
