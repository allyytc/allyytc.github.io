# Portfolio documentation

## Start here

- [Current state](CURRENT_STATE.md): implementation handoff, active exports and known limits.
- [Project brief](PROJECT_BRIEF.md): enduring design/content requirements.
- [Agent instructions](../../AGENTS.md): mandatory safeguards and selective reading rules.

Read only the documents relevant to the task. File presence does not make a document an active instruction. Runtime content lives in `src/content/`; historical snapshots preserve original wording.

## Working guides

- [Cabin editor guide (development only)](CABIN_EDITOR_GUIDE.md)
- [Visitor camera limits](CAMERA_LIMITS.md)
- [Blender → GLB → React Three Fiber pipeline](BLENDER_PIPELINE.md)

## Content preservation and provenance

- [Existing portfolio content inventory](CONTENT_INVENTORY.md)
- [Migration checklist — Phase 6C](MIGRATION_CHECKLIST.md)
- [Static source text](SOURCE_TEXT.md)
- [Original media locations](MEDIA_LOCATIONS.md)
- [Preserved source links](LINKS.md)

## Asset licenses, credits and media records

Keep these records and their license files even when an asset or phase is superseded. Some later repair and interface-asset records remain embedded in the [archived reports](archive/README.md).

- [3D asset audit and acquisition register](ASSET_MANIFEST.md)
- [Asset register](ASSET_REGISTER.md) (current owner-supplied files, including the resume PDF)
- Historical phase registers (Phase 4B–7G asset and media provenance) and the old-site reference snapshots were removed from the public repository on 2026-12-19. They are kept unchanged in the private `allyytc/portfolio` archive (commit `cc37409`); licensing and attribution obligations recorded there still apply.

## Recorded audits and verification procedures

These reports are dated baselines. Re-run relevant checks for the current revision; do not assume old results still pass.

- [Phase 7B — performance and technical optimization](PERFORMANCE_REPORT.md)
- [Phase 7B — accessibility audit](ACCESSIBILITY_AUDIT.md)
- [Phase 7B — regression and launch-audit checklist](REGRESSION_CHECKLIST.md)

## Historical material

- [Archive index](archive/README.md): completed phase reports, old plans and repair/polish history.
- `reference/`: pinned inert original-source snapshots and manifests; preserved unchanged.
- `evidence/`: screenshots, measurements, migration ledgers and acquisition records; preserved in place.
- [Content code guide](../../src/content/README.md) and [studio code guide](../../src/studio/README.md).

## Documentation maintenance

Update `CURRENT_STATE.md` when active behavior/assets change. Put durable instructions in the relevant guide, facts in typed content, and licenses/credits in the relevant register. Keep substantive task findings concise; avoid a new report for every small adjustment. Archive superseded reports without erasing history or treating old task instructions as current scope.

Documentation reorganized on 2026-12-15: 30 historical documents archived, the accumulated brief preserved as `archive/PROJECT_BRIEF_HISTORY.md`, active summaries refreshed, and relative Markdown links rebased. No source snapshot, evidence, license, media, application source or asset was removed. Historical scripts may still mention former report paths; consult the archive index when reproducing an old phase.
