# Easel alignment · 2026-11-17

Owner requested seating the artwork correctly on the easel. The original stand's display surface faces along its local X axis, while the added flyer/frame faces along local -Y. The prior placement also offset the flyer ahead of the support ledge. Repair the assembly, preserve the actual flyer and its aspect ratio, and keep Design navigation and editor movement working.

## Asset register

Easel: plaggy, https://opengameart.org/content/easel, CC0 1.0, previously acquired under `assets/source/phase7c/easel/Easel/`. Modification/commercial use permitted; no mandatory attribution, existing voluntary credit retained. See [../ASSET_MANIFEST.md](../ASSET_MANIFEST.md). Artwork: Ally Chen's existing Cookies & Clubs flyer, retained from the portfolio with its original media association; no external artwork acquired. Frame and alignment refinements are original project work.

Planned modifications: turn the easel to face the flyer, seat the scaled frame on the support ledge, and lean the image/frame together against the stand. Destinations: focused editable `assets/blender/easel-aligned.blend`, intermediate `assets/optimized/easel-alignment/`, and derivative world GLB. Existing sources, licenses, media, and saved layout stay intact. No downloads, paid services, or deployment.

## Verification

Turned the original stand 90° to match the flyer-facing direction, seated the frame at the tray's 0.84m top plane, and tilted the frame/image back 16.7°. Uniform artwork scale 0.82 preserves its aspect ratio and lets it fit the support height. Added a shallow wooden resting ledge so the frame is supported after clearing the upright faces. Flyer image and its existing runtime texture remain unchanged.

`align_easel_artwork.py` retains a focused editable assembly in `assets/blender/easel-aligned.blend`. `patch_easel_glb.py` replaces only ArtEasel geometry in `midnight-cabin-world-easel-aligned.glb`, asserting all scene nodes, all materials, all other meshes, and the original binary payload remain unchanged. Both desktop and mobile use that world export. The original world/source files and saved layout are untouched.

Build/typecheck, script syntax checks, and diff whitespace checks passed. Inspected close front/side views and desktop/mobile overviews: frame rests on the ledge, aligns with the supports, and the legs do not protrude through the flyer. Clicking the artwork still opens Design; moving the easel moved all four component meshes together by the same 0.4m test offset. No page errors. Local browser checks only; no physical phone or full historical suite run.

Evidence: [before](../evidence/easel-alignment/before.png), [after](../evidence/easel-alignment/after.png), [side](../evidence/easel-alignment/side.png), [mobile](../evidence/easel-alignment/mobile.png), plus geometry-patch and interaction JSON audits in [evidence/easel-alignment](../evidence/easel-alignment). No deployment.
