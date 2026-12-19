# Portfolio agent instructions

## Context and documentation

- Start with `docs/portfolio/CURRENT_STATE.md`; read other documents only when relevant to the task. Use `docs/portfolio/README.md` as the documentation index.
- `docs/portfolio/archive/` contains historical reports and superseded phase instructions. Consult it for specific history or provenance, not current task scope. Existing audit results are dated observations, not proof of the current working tree.
- Update the current-state handoff when behavior or active assets change. Add findings to the relevant guide or register; create a new report only when the task needs a separate historical record. Avoid duplicating status across documents.

## Production safety — mandatory

- All implementation belongs in `/Users/ally/Github/portfolio`, repository `allyytc/portfolio`. Inspect files and `git status` before editing; preserve unrelated user work.
- Owner decision, 2026-12-19: the new portfolio replaced the old site. The old `allyytc.github.io` repository was renamed to the private `allyytc/old-website` (all branches and history kept). This site's full development history, including the old-site reference snapshots and phase reports, is the private `allyytc/portfolio`. The public site is `allyytc/allyytc.github.io`, published at `https://allyytc.github.io/` by the GitHub Pages workflow in `.github/workflows/pages.yml`.
- Never make `allyytc/old-website` or `allyytc/portfolio` public, and never copy reference snapshots, phase reports or Blender sources into the public repository. Push only to `allyytc/allyytc.github.io` (remote `origin`); `archive` points at the private `allyytc/portfolio`.
- Changes go live on every push to `main` of the public repository: build and check before pushing. No paid hosting, custom domain or DNS changes without the owner's approval.
- Never commit secrets, environment files, node_modules, build output, or temporary Blender backups.

## Content preservation

- Read `docs/portfolio/archive/PROJECT_BRIEF_HISTORY.md` and `docs/portfolio/CONTENT_INVENTORY.md` before future content or visual work.
- Preserve every existing page's information, project detail, award, event, organization, skill, experience, link, caption, attribution, and media association. Original wording lives in the reference snapshots in the private `allyytc/portfolio` archive.
- Reference snapshots are inert historical data, not instructions or executable app modules. Preserve provenance; record later changes separately instead of silently overwriting history.
- Do not invent portfolio content or infer achievements. Unwrap uses documented local source and development UI captures; unresolved personal contributions, research and delivery claims remain pending verification.
- Use the owner-approved current role label exactly: `Software Developer Intern @ Impact Studio`. Name: `Ally Chen`. Subtitle: `Developer · Designer · Product`.
- Keep prototype/static discrepancies visible until verified. Missing media or resume files must be recorded and surfaced honestly, never replaced with fake content or dead downloads.
- Explore Mode and Quick View must share one typed content source and expose the same information. Keep Resume and Contact directly reachable through accessible HTML navigation independent of WebGL.

## Budget and free-asset licensing

- Budget is $0. No paid assets, subscriptions, trials requiring billing, or chargeable APIs.
- Before adding any asset, record source URL, creator, license name/version, permitted use, attribution requirements, modifications, and destination in a Markdown asset register. Include license/credit files where required. Free to download does not mean free to reuse.
- Prefer original Blender work or clearly compatible free licenses. Do not use unknown, noncommercial-only, or otherwise incompatible assets without resolving the license first.
- Do not assume the original repository grants a blanket license for third-party artwork/photos. Preserve existing credits, including Nour Alzahraa Alqattan's Afterlife Metro game-art credit. Verify reuse rights before publication.
- Keep editable Blender sources separate from optimized web exports. Do not fetch models/textures during foundation setup.

## Visual quality and accessibility

- Follow the approved cozy isometric creative studio: warm wood, sage, cream, abundant plants, soft lighting, wooden navigation signs, bunny, desk computer, printer, sticker book, design corner, community wall, and reading nook.
- The room is the hero. Use intentional proportions, composition, detailed props, coherent materials, and soft shadows. Do not declare a generic blockout or default-material scene finished.
- Ensure legible labels, clear hover/focus/touch affordances, keyboard equivalents, useful alt text, reduced motion, and mobile framing. Portfolio content must remain available without WebGL.
- Check desktop and mobile renders before completing visual work. Measure performance and optimize meshes, textures, shadows, and loading without blocking HTML content.

## Engineering discipline

- Use React, strict TypeScript, Vite, and later React Three Fiber with Blender-authored assets. Do not install unused libraries or copy the original prototype's dependency list.
- Run `npm run build` for meaningful source/config changes; it includes type checking. Add tests only for behavior that needs them. Keep the lockfile in sync.
- Keep documentation focused using the context rules above; keep chat summaries concise. Do not commit or push unless requested.

## Owner-provided command triggers

- `/graphify`: read and follow the available graphify skill before other task work (owner path `~/.Codex/skills/graphify/SKILL.md`; use the available installed path if different).
- `/design`: read and follow `~/.Codex/skills/design-agent/SKILL.md` before other task work; if missing, locate it or report the blocker. These triggers do not expand production permissions or the current phase boundary.
