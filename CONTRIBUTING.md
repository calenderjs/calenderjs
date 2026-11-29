# Contributing to CalenderJS

Thanks for your interest in contributing. This file covers the practical steps to get set up and submit a change. For the full set of project rules (RFC process, package conventions, invariants), [AGENTS.md](./AGENTS.md) is the authoritative source — read it before making non-trivial changes.

## Setup

- Package manager: **pnpm** only (never `npx`).
- Node: `>= 20.19.0` or `>= 22.12.0`.
- Install: `pnpm install`
- Dev (React demo): `pnpm dev:react`

```bash
pnpm test                                     # run all tests
pnpm --filter @calenderjs/calendar test       # run one package's tests
pnpm build                                    # build all packages
pnpm lint                                     # lint
pnpm typecheck                                # typecheck
pnpm validate:docs                            # validate LLM-facing doc links
```

## Before you write code

This repo is **RFC-driven**: non-trivial changes (new features, API changes, significant refactors) need an RFC under `.spec/rfc/` created and approved _before_ implementation. See AGENTS.md's "RFC 驱动开发" section for the full requirements (test coverage thresholds, E2E scenario priorities, demo-verification rules). Trivial fixes (typos, obvious bugs with a one-line fix) don't need one — use judgment, and ask in your PR description if unsure.

## Submitting a change

1. Open or update the relevant RFC first if your change is non-trivial.
2. Make your change, keeping it scoped to what the RFC (or the trivial fix) actually requires.
3. Before opening a PR, run:
   ```bash
   pnpm lint && pnpm typecheck && pnpm test
   ```
4. If your change touches `demos/react/` or other observable user behavior, verify it by hand in the running demo (`pnpm dev:react`) — don't rely on code reading or tests alone.
5. Commit messages: this repo uses [Conventional Commits](https://www.conventionalcommits.org/) style (`feat(scope): ...`, `fix(scope): ...`, `docs(scope): ...`).
6. Open a PR against `main`. CI must pass (Unit Tests, Typecheck, Build, Lint, E2E Tests) before merge.

## Code of Conduct

This project follows the [Code of Conduct](./CODE_OF_CONDUCT.md). By participating, you agree to abide by it.
