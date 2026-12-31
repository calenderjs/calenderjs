# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> This changelog starts at `0.3.1`, the version at the time this file was introduced. Earlier history is not backfilled; see `git log` for prior changes.

## [Unreleased]

### Added

- `LICENSE`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, and this `CHANGELOG.md` at the repository root.
- `skills/calenderjs-usage/SKILL.md`: an Agent Skill documenting how to consume `@calenderjs/calendar` (and its React/Vue wrappers) from another project.
- `AGENTS.md`: a golden rule requiring any RFC that changes user-observable behavior to include a demo-update item in its Acceptance section, verified by hand before closing.
- Calendar `mode` attribute/property (`"readonly" | "editable"`) on `<wsx-calendar>` and the React wrapper, gating drag/resize/keyboard update requests at a single funnel point.
- `@calenderjs/vue`: `mode` prop added to the Vue wrapper, matching the React wrapper's existing support.
- `demos/react`: a UI toggle to switch the calendar between `editable` and `readonly` mode, for hands-on comparison in the running demo.
- `license`, `repository`, `homepage`, and `bugs` fields added to every published package's `package.json`, so the npm registry page for each package links back to this repository.
- Calendar i18n (RFC-0055, fixes #24): added BCP 47 `locale`, overridable `messages`, and pluggable `i18n` adapter (`t`, `weekdays`, `formatters`) support across `<wsx-calendar>`, its Month/Week/Day views, `@calenderjs/react` (including localized SSR placeholder), `@calenderjs/vue`, and built-in event detail plugins (`defaultPlugin`, `appointmentPlugin`, `EventDetailPluginRegistry`), while preserving Chinese defaults when `locale` is unset.

### Fixed

- `CODE_OF_CONDUCT.md`: replaced the placeholder reporting contact with a link to the GitHub issue tracker.

## [0.3.1]

Baseline version at the time this changelog was introduced.
