# Visitor camera limits

Owner reference update, 2026-11-17: bound horizontal rotation between the initial front overview screenshot and the supplied opposite-side screenshot. This supersedes the temporary unrestricted visitor orbit.

`StudioCamera.tsx` uses -1.1 radians (approximately -63°) for the opposite-side stop, estimated from the screenshot, and the default overview azimuth (approximately 32°) for the front stop. Vertical and zoom limits remain as configured. The development editor's free camera remains unrestricted.

Validation: production build passed; browser keyboard rotation reached both stops despite repeated input, and Home restored the overview. Desktop side view and mobile overview renders were inspected locally.
