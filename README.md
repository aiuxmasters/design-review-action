# design-review-action

A GitHub Action that flags hardcoded colors and pixel values in changed CSS/SCSS files on a pull
request — the values that should be design tokens (`var(--color-brand-500)`, `var(--spacing-sm)`)
instead of literals.

This operationalizes the `design-system-audit` check from
[`agentic-design-tools`](https://github.com/aiuxmasters/agentic-design-tools) as CI, so drift gets caught
on the PR instead of at review time.

## What it catches

```css
.btn {
  color: #ffffff;      /* flagged: hardcoded-color */
  padding: 16px;        /* flagged: hardcoded-spacing */
}

:root {
  --color-brand-500: #5b8def;  /* not flagged — this is the token definition */
}

.card {
  color: var(--color-brand-500);          /* not flagged — already a token reference */
  padding: var(--spacing-sm, 4px);        /* not flagged — fallback inside var() is fine */
}
```

Only files changed in the pull request are scanned (via the GitHub API, not a local git diff), and results
are written to the job summary plus inline `::warning` annotations.

## Usage

```yaml
name: Design review

on:
  pull_request:

jobs:
  design-token-audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: aiuxmasters/design-review-action@v1
        with:
          extensions: ".css,.scss"
          fail-on-violation: "false"
```

## Inputs

| Input | Description | Default |
|---|---|---|
| `github-token` | Token used to list changed PR files | `${{ github.token }}` |
| `extensions` | Comma-separated file extensions to scan | `.css,.scss` |
| `fail-on-violation` | Fail the run if any hardcoded values are found | `false` |

## Outputs

| Output | Description |
|---|---|
| `violation-count` | Number of hardcoded design values found |

## Scope

Detects literal hex colors and `px` values used directly as a CSS property's value. It does not (yet)
cover inline styles in JSX/TSX, `rgb()`/`hsl()` functions, or other unit types — contributions welcome.

## Development

```bash
npm install
npm test         # scan.ts + summary.ts logic, no GitHub API required
npm run build    # bundles src/index.ts -> dist/index.js via @vercel/ncc
```

`dist/index.js` is committed (GitHub Actions run the bundle directly, not `node_modules`) — CI fails if
`npm run build` produces a diff, so `dist/` can't drift from `src/`.

## License

MIT — see [LICENSE](./LICENSE).
