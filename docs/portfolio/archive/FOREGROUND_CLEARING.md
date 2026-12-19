# Foreground clearing

Owner request, 2026-11-17: remove the miniature trees in front of the cabin and replace them with varied grass and rocks.

`CabinForest.ts` replaces curated trees under three units tall at z > 5.5 with low ground cover. Background/side woodland and the original planting JSON remain intact. The replacement applies to desktop and compact rendering.

`foregroundCover.ts` uses two instanced geometries: tapered grass tufts and flattened faceted stones. Patches alternate grass-led, mixed and stone-led arrangements with deterministic irregular spacing, scale and rotation. No new downloads or textures; provenance is in `ASSET_MANIFEST.md`.

Validation: `npm run build` passes. Desktop (1440 × 1000) and mobile (390 × 844) browser captures inspected; no browser errors. Ground cover clears the cabin, steps and navigation signpost. Captures: `evidence/foreground-cover/desktop.png`, `mobile.png`. Observed scene totals: 339 draw calls, 813,296 desktop triangles / 453,728 mobile triangles; 29 textures. Ground cover contributes two instanced meshes.
