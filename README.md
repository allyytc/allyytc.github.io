# Ally Chen — Portfolio

Local interactive portfolio: a cozy timber cabin and spruce woodland, with shared HTML content accessible through Studio Menu. Built with React, strict TypeScript, Vite and React Three Fiber.

## Run locally

Use Node.js 22.12+ (22.x) or 24+ and npm. On a fresh checkout, run `npm ci`, then:

```sh
npm run dev
```

Open <http://127.0.0.1:5173/>. Development and preview bind to localhost.

## Checks

- `npm run build`: TypeScript checking and production build.
- `npm test`: Playwright suite; see `playwright.config.ts` for browser/server setup.
- `npm run audit:a11y`: targeted HTML accessibility checks.
- `npm run preview`: preview the build locally.

## Where to start

- [Current state](docs/portfolio/CURRENT_STATE.md): active assets, code entry points and known limits.
- [Documentation index](docs/portfolio/README.md): guides, preservation records, licensing and history.
- [Agent instructions](AGENTS.md): mandatory repository, content and production safeguards.

All implementation belongs in `allyytc/portfolio`. The original `allyytc/allyytc.github.io` repository and live domain are read-only. No deployment or publication is authorized by this documentation cleanup.
