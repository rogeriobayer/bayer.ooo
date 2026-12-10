# Dependency updates and incremental security fixes

Renovate can open updates at any time, including major updates. Non-major
updates and daily lockfile maintenance can automerge after successful checks.
Security alerts inherit the same non-major automerge policy; major updates
remain available for review. The concurrent PR limit remains 20.

The `Security Audit` job runs on PRs, main pushes, the daily schedule, and manual
dispatch. Only the audit command is advisory on PRs: existing advisories must
not block individual dependency improvements. Installation errors still fail.
Builds, lint, unit tests, Playwright, and CodeQL keep their existing behavior.

Audit output is saved as the `security-audit` artifact for 14 days, and the job
summary records the actual audit outcome. Main, daily, and manual audit runs
still fail for moderate-or-higher findings. A green PR audit job means the
advisory scan completed, not that the dependency tree has no vulnerabilities.
Run `npm run security:audit` locally for the strict audit.

On November 11, 2026, the Wrangler PR's unit tests passed while its security
audit failed. Other unrelated Renovate PRs and the scheduled main audit also
failed. A local `npm audit --json` reported 11 moderate affected packages and
no high or critical findings, through glob/minimatch and the OpenNext/ESLint
dependency chains. This is a snapshot; audit results change over time.

Resolve those findings in focused dependency PRs, reviewing the report after
each merge. Prefer compatible upstream updates, then targeted transitive
updates after checking compatibility. Handle major migrations separately.
Do not use `npm audit fix --force` to force a clean report: the observed audit
suggested downgrading `@opennextjs/cloudflare` to 0.3.0 for one dependency chain.
No advisories are allowlisted or hidden by this policy change.

## Compatibility failures checked December 9, 2026

At inspection, seven open Renovate PRs had all checks passing. Three had actual
compatibility failures; the PR security audit remained advisory and green:

- #302 (`js-yaml` 5): `gray-matter` called `safeLoad.bind` at module load, before
  our custom engine could take effect. The content helper now parses YAML front
  matter directly with `js-yaml.load`, and `gray-matter` is removed. Tests cover
  YAML lists, dates, multiline values, BOM/CRLF, images and Markdown separators.
- #301 (ESLint 10): `eslint-plugin-react` used removed rule context methods.
  `@eslint/compat` now adapts the Next, React and Hooks rule plugins. The lint
  rules still run; lint failures are not made advisory.
- #300 (Vite React plugin 6): the plugin imported `vite/internal`, unavailable in
  the independently pinned Vite 7. Renovate now groups Vite, its React plugin,
  Vitest, UI and coverage packages across major/minor boundaries so compatible
  toolchain updates are proposed together. The existing major Vite and plugin
  branches should be replaced by this grouped update after the config lands.

The seven green PRs were major updates, which intentionally still require a
manual merge under the existing Renovate policy. Green checks do not mean that
major updates automerge. No branch protection or quality checks were disabled.

Validation for these changes also ran in an isolated checkout with js-yaml
5.6.0, ESLint 10.16.0, @vitejs/plugin-react 6.3.1 and Vite 8.4.2: content tests,
application tests with coverage, lint and a production build passed. The main
checkout keeps its existing dependency versions apart from adding @eslint/compat
and removing gray-matter; compatible major upgrades still arrive through Renovate.
