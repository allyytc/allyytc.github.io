# Staircase repair · 2026-11-17

Owner request: remove the stair railing and fill the black coloring spots. Scope is the staircase only. Keep the loft guardrails, room layout, camera limits, and every content destination.

## Asset register

- Source URL: https://kenney.nl/assets/furniture-kit (previously acquired `stairsOpen.glb`, Furniture Kit 2.0).
- Creator: Kenney; subsequent stringers, oak material, and integration are original project work.
- License: CC0 1.0, as recorded in [../PHASE4B_ASSETS.md](../PHASE4B_ASSETS.md). Modification and commercial reuse permitted; attribution optional. Retained license: `assets/source/kenney-furniture-kit/License.txt` and `public/licenses/Kenney-CC0.txt`.
- Modifications: remove the original project-authored stair handrail and three posts, weld coincident mesh vertices, orient faces consistently, bake a separate 512px oak texture under soft ambient lighting. Retain original tread and stringer geometry.
- Editable destination: `assets/blender/staircase-repaired.blend`; intermediate export and texture: `assets/optimized/staircase-repair/`; web destinations: `public/models/loft-studio-stairs-repaired.glb` and `public/models/loft-studio-stairs-repaired-compact.glb`.
- No asset downloads, paid services, or external graphics added. Existing source files and previous web exports remain intact.

## Findings and implementation

Live Blender MCP was disconnected. Work used the local Blender executable in background mode, reading `studio-phase7d.blend` without overwriting it. The baked staircase had black texture samples on many underside faces; the editable imported tread mesh contained split coincident vertices and inconsistent normals. An isolated repair avoids another room-wide bake.

`repair_staircase.py` creates a focused editable source and single-mesh replacement from the existing procedural wood materials. `patch_staircase_glb.py` appends the replacement geometry/material/texture to each prior GLB and replaces only the staircase primitive record. It asserts every node, every other mesh, and the entire original binary prefix are unchanged. The compact model keeps its existing 2048px room atlas; both variants use the same small 512px stair atlas.

## Validation

- Build and strict type checking passed; `git diff --check` passed. Existing Vite notices remain.
- Inspected close-up browser before/after images and the desktop/mobile overview. The black tread patches and inclined handrail/posts are gone; loft guardrails and adjacent room geometry remain.
- Both actual model URLs loaded without page errors. Projects and Resume navigation passed.
- Staircase geometry reduced from 1,614 to 550 triangles; 323 coincident source vertices welded. One additional small 512px texture/material is used; previous room atlases are retained.
- Both GLB patch audits assert all nodes, other meshes, previous materials/textures, and original binary payload remain unchanged. Saved layout JSON was not modified.
- Editable `.blend` keeps the procedural wood version and baked web version in separate focused scenes, without disconnected historical atlas targets. No live Blender UI state was changed.
- Not verified: physical mobile hardware or a full end-to-end suite. Desktop and 390px mobile checks used local Chrome. No deployment or publication.

Evidence: [browser before](../evidence/staircase-repair/browser-before.png), [browser after](../evidence/staircase-repair/browser-after.png), [mobile](../evidence/staircase-repair/mobile.png), and the JSON source/GLB/browser audits in [evidence/staircase-repair](../evidence/staircase-repair).
