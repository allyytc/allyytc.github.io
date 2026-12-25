# Existing portfolio content inventory

Inspected 2026-10-26 (America/Los_Angeles). This is a preservation inventory, not newly authored portfolio copy.

## Sources and preservation method

- New destination: <https://github.com/allyytc/portfolio>, initially clean `main`, tracking `origin/main`, commit `0d00747` (Initial commit), with only an 11-byte README. No existing app, dependencies, assets, or deployment files.
- Original read-only source: <https://github.com/allyytc/allyytc.github.io>, branch `main`, pinned commit `35ecfec2c43c535ea013e23720ffa6ad73108f10`.
- Live reference: <https://allyytc.github.io/>. A read-only HTTP GET succeeded; homepage content matched the pinned `index.html` apart from trailing whitespace. This does not verify deployment parity for every subpage.
- Complete recursive file metadata is preserved in [reference/FILE_MANIFEST.json](reference/FILE_MANIFEST.json), including Git blob SHAs and byte sizes. The returned tree was not truncated.
- Exact content-bearing static HTML/JS and the six portfolio-content React components are preserved as inert `.txt` files under `reference/`. These keep long descriptions, contribution lists, captions, dynamic organization data, original URLs, and gallery order intact. No original repository files or settings were changed.
- All media paths are enumerated in [MEDIA_LOCATIONS.md](MEDIA_LOCATIONS.md). Source-relative paths in this inventory refer to the original repository, not files already imported into the new app. Existing media has been located, not downloaded. No 3D assets have been researched or fetched.
- [SOURCE_TEXT.md](SOURCE_TEXT.md) provides a readable extraction of static page text; full HTML/JS snapshots remain authoritative for markup, captions, dynamic data, and links.

## Pages, sections, and navigation

- `/` / `index.html`: hero with name, degree/minor, university/year, role and dates; View Projects, Resume, Contact CTAs; Education; About Me; Experience; Skills; Contact; copyright footer.
- `projects.html`: introductory copy and category navigation; `#in-progress`, `#hackathons`, `#past-projects`, `#design-work`; Graphics (`#design-graphics`) and Stickers; expanded project descriptions/roles/problems/features/stacks; full-screen galleries; Contact/footer.
- `involvement.html`: Campus & Community introduction; Clubs & Organizations; organization tabs and photo gallery; Events; Contact/footer. Original anchors: `#clubs-coe`, `#clubs-startup`, `#clubs-dfa`, `#clubs-bh`, `#clubs-ai`, `#events`.
- `beaverhacks-2026.html`: back link to Involvement Events; hero; About the Event; Event Photos; My Role; Marketing & Outreach; Merch & Design; Volunteer Coordination; Sticker Designs; Merch Photos; Contact/footer.
- `innovation-jam-2026.html`: back link; hero; About the Event; Event Photos; My Role; Event Coordination; Branding & Merch; Pitch Sessions; Design Showcase (Stickers, Name Tags, Award Plaques, Tote Bag); Contact/footer.
- `eweek.html`: back link; hero; About the Event; Event Photos; My Role; Brand Identity; Outreach & Promotion; Sticker Design & Production; Sticker Designs; Contact/footer.
- `nav.js`: shared desktop/mobile navigation to About, Experience, Skills, Contact, Resume, Projects/category anchors, organizations, and all three event pages. Home mark: AC.
- `projects.js`: project/design accordions, hash navigation, sticker collections, media gallery data and captions, modal controls.
- `script.js`: scroll-in behavior; `style.css`: original presentation. These are implementation references, not additional content pages.
- `app/`: separate React/Vite prototype with Hero, About, Projects, Involvement, Skills, Contact, loading/cursor/particle effects and UI components. Do not assume it is the deployed homepage or that its claims supersede the static pages.
- `graphify-out/`: generated knowledge-graph/report/cache/Obsidian artifacts. Preserve their locations in the manifest; they are secondary derived material, not portfolio pages or authority for biography. Historical generated resume references differ from current static source.

## Identity, education, About, and experience

- Name: Ally Chen.
- Approved new subtitle: **Developer · Designer · Product**.
- Approved desired current role label: **Software Developer Intern @ Impact Studio**.
- Historical source role: Web Developer Intern; Impact Studio · Oregon State University; May 2026–Present. Preserve this wording in source history; use the approved new label in new presentation.
- Education: B.S. Computer Science; minor in Business Information Systems; Oregon State University; static site year 2028 and About specifies graduating June 2028.
- About preserves interest in software engineering, UX/UI, product, and other technology paths combining business/design/creative work; internship and new-grad interest; shipping products and learning from teams.
- About describes Drupal/Figma work at OSU Impact Studio; award-winning computer-vision and real-time-web hackathon projects; end-to-end work from wireframes and user research through React, Python, API integration; Startup Hub co-founder; DFA nonprofit project lead serving 300+ daily users.
- Experience: full Impact Studio redesign, navigation/homepage hierarchy/content layout; management of site and subdomains using Drupal/HTML/CSS; end-to-end faculty initiative subdomain configuration and launch; website-traffic analysis and performance reports supporting UX/content decisions. View Work links to `projects.html#project-impact-studio`.
- Associated portraits: `headshot.jpg`, `about-photo.jpg`; prototype uses `app/public/headshot.jpg`. Other root photographs: `DSC00612.JPG`, `involvement-photo-original.jpg`, `involvement-photo-crop-test.jpg`; preserve without assigning an unverified new use.
- Footer: © 2026 Ally Chen in static pages. Prototype footer says 2027; this is a discrepancy, not a current-year instruction.

## Software projects (nine existing)

### In Progress — Impact Studio Website

- Source anchor `projects.html#project-impact-studio`; status: Implementation in Progress.
- Ground-up OSU Impact Studio redesign in Drupal, HTML/CSS, UI/UX Design, Figma. Homepage hero, navigation, hierarchy, lifecycle process visualization, team directory, faculty/student/partner portfolio pages.
- Role: Web Developer Intern bridging marketers, designers, and web contributors; Figma wireframes, mood boards, iterative mockups, stakeholder/team feedback, design and implementation.
- Problem: jargon-heavy/repetitive copy, weak hierarchy, small typography, unbalanced spacing, mission and audience hard to understand.
- Link: <https://impactstudio.oregonstate.edu/> (Site Progress).
- Media: `impact-live/{home-desktop,about-desktop,portfolio-desktop,home-mobile}.webp`; `impact-wireframe/mock 3.png` (Homepage), `mock 1.png` (About Us). Source marks additional wireframes “More coming soon…”.

### In Progress — Corvallis Daytime Drop-In Center Website

- Source anchor `projects.html#project-cddc`; status: In Progress – Development Sprint.
- Stack/tags: WordPress, React, Tailwind CSS, SQL, Design Thinking, Figma, User Research, Accessibility.
- Audience-driven redesign for unhoused Benton County community members and donors. Guest navigation prioritizes Get Help, Contact Us, About Us, Donate; donor page emphasizes trust. Warm, mobile-first experience with multilingual support and ADA compliance as goals.
- Role: DFA Project Lead for an 11-member cross-disciplinary team; discovery, requirements, iterative wireframes, front-end design/code, direct nonprofit collaboration; source states 300+ daily users. Work continued with teammates after the DFA term ended.
- Preserve process narrative: collaborative discovery and repeated nonprofit feedback, two audiences/design directions, donor tone shaped by feedback.
- Upcoming source scope: replace 2020 homepage promo video; monthly rotating services calendar; interactive center-history storyline; community art gallery/connections page; full mobile redesign; expanded donation impact breakdown; ongoing ADA audit.
- Link: <https://corvallisddc.org/en/> (Current Site).
- Media: `cddc-wireframes/{home,get-help,contact,about,donate}.png`; more work marked coming soon.

### Hackathon — KO.rbit

- Source anchor `projects.html#project-korbit`; award: 1st Place SpaceXAI Track, DubHacks 2026; four-person team.
- Real-time two-player lightsaber duel: laptop MediaPipe Pose body tracking, phone motion sensors as saber, QR pairing; 3D cockpit/catalog explorer and roulette into Mars or Neptune.
- Contributions: 3D cockpit lobby/radar/console, avatar creator, battle HUD, NASA MOLA Jezero Crater Mars floor, Neptune atmospheric arena, planetary roulette/handoff.
- Stack: React, TypeScript, JavaScript, Vite, Three.js, React Three Fiber, WebGL, MediaPipe Pose, Node.js, Socket.IO, Perceptron, Python importers for NASA/JPL/CelesTrak/HYG; xAI Grok Voice copilot LYRA.
- Features: server-owned hits/health/stamina/guards; searchable real stars, exoplanets, galaxies, satellites, spacecraft with fact cards; opt-in KO replay with Perceptron highlights ending on server-confirmed finish.
- Links: <https://github.com/dubhack26/KO.rbit>, <https://devpost.com/software/space-battles-aei3wz>, <https://www.youtube.com/watch?v=Ta64tj6uJc4>.
- Media: `korbit-gal/{title,cockpit,duel,mars-arena,solar-view}.webp`; demo embed `https://www.youtube.com/embed/Ta64tj6uJc4`.
- Owner-approved change (2026-12-19): the KO.rbit screenshots carousel now shows title, ten owner-provided screenshots, solar-view and the Hubble/Earth view; cockpit, duel and mars-arena were removed from the carousel by the owner (source files and records kept). See `ASSET_MANIFEST.md`.
- Owner-approved change (2026-12-19): KO.rbit description replaced with owner-supplied text (matches the project README "Why it's cool"); My Role adds "UI and animations" and "Overall user experience" (owner-stated; README team table lists Ally under UI and animations); Tech Stack, Features, new Challenges and What We Learned sections, and the React Three Fiber / xAI Grok Voice tags are summarized from `dubhack26/KO.rbit` README at `fdf3c543b990a77c5a80af96f30877a5fb3fd7b7`. The previous wording remains in the pinned reference snapshot.

### Hackathon — ER Overwatch

- Award: 1st Place Overall, QuackHacks 2026.
- Computer-vision ER waiting-room surveillance prototype: collapse alerts, nurse dashboard, remote vitals, AI patient casefiles, patient wait portal.
- Contributions: front-end nurse sign-in/queue/vitals/alerts dashboard; OpenCV exploration followed by Gemini video collapse processing; overlapping clip windows and token/frame-volume iteration.
- Stack: Next.js, React, TypeScript, Vite, Tailwind CSS, FastAPI, Python, MediaPipe, LiveKit, Gemini API, REST API, WebSockets, Computer Vision, rPPG, Machine Learning.
- Preserve original problem narrative and its “over 1,000” deaths claim as source material, not newly verified medical evidence; verify before reusing as a factual public statistic.
- Links: <https://eroverwatch.tech>, <https://github.com/Jonjlim/Quack3-AJAE>, <https://2026.quackhacks.org/projects/winners/er-overwatch>.
- Media: `ero-gal/{image-02,nursedash,fall-alert,patient,qr,thumbnail}.webp`; awards `ero-gal/awards/{IMG_2647,IMG_2654}.WEBP` and root `ero-award/` copies; demo `https://www.youtube.com/embed/7biBbQWCngY`.

### Hackathon — ComboCraft

- Award: 1st Place, QuackHacks 2025 (gallery caption says 1st Place Overall).
- Gesture-based browser combat game in the Inferno Realm: fist/fireball, open hand/ice shard, pointed finger/lightning; chained combos; Demon Boss phases; three difficulty settings; dual-hand casting, mana/orbs, tutorial, pixel-art menus.
- Contributions: how-to/instructions; composited player webcam overlay with MediaPipe Selfie Segmentation; custom sklearn gesture classifier alongside MediaPipe Hands; JavaScript canvas boss/spell/combo/UI systems. Preserve segmentation/frame-timing iteration and replacement of 60 FPS backend polling with a command pipeline.
- Stack: JavaScript, HTML/CSS, Python, Flask, OpenCV, MediaPipe Hands/Selfie Segmentation, scikit-learn.
- Links: <https://github.com/alwxngn/ComboCraft>, <https://devpost.com/software/combocraft-azuynr>.
- Media: `combo-game/gallery.jpg`, `combo-game/gallery (1).jpg` through `(7).jpg`; event photos/video in `combocraft-event/`, including `MAH01763.MP4`; demo `https://www.youtube.com/embed/xNuD9hViZFQ`. Exact slide order and captions in `reference/projects.js.txt`.

### Hackathon — Lantern

- Source anchor `projects.html#project-lantern`; HackMIT 2026, September 19–20; 24-hour prototype.
- Unitree Go2 companion for someone living with dementia, inspired by a teammate's grandmother; phone microphone/speaker for screen-free interaction and a caregiver web app.
- Built: caregiver onboarding/check-ins/routine/Night Watch/zone map/alerts/timeline; QR phone pairing; ElevenLabs check-in playback and Deepgram reply transcription; walk/follow/home/fixed robot actions through DimOS bridges; painted danger zones with Twilio SMS/call escalation. Phone talks through cloud app and bus, not directly to robot.
- Stack: React, TypeScript, Vite, Tailwind CSS, FastAPI, Python, Deepgram, ElevenLabs, Twilio, DimOS, Unitree Go2.
- Source has no separately labeled personal contribution; do not invent one.
- Links: <https://github.com/alwxngn/Lantern-HackMIT2026>, <https://plume.hackmit.org/project/krpqx-lffop-wpuom-ttmme>, <https://www.youtube.com/watch?v=UiwDwaL6978>.
- Media: demo `https://www.youtube.com/embed/UiwDwaL6978`; no Lantern-specific image directory in the inspected tree.

### Past — Sally's Coffee Shop POS System

- Full-stack class project: 5-table relational schema, 8+ REST API endpoints/full CRUD, four stored procedures for order workflows, loyalty points/rewards/redemptions.
- Contribution: database schema and complete backend/endpoints/stored procedures.
- Stack: Node.js, Express, MySQL, REST API, phpMyAdmin.
- Link: <https://github.com/allyytc/Sallys-POS>. No dedicated media located.

### Past — Afterlife Metro

- Recognition: Hall of Fame – CS 290. Multiplayer narrative simulation/co-op human-and-ghost adventure; dynamic events and player storytelling; 5+ modular systems including character tracking, branching event logic, leaderboard; JSON data models; three-month team project.
- Contribution: event and character systems. Stack: JavaScript, HTML/CSS, Godot, JSON; gallery describes Godot 4.5 browser build and Express leaderboard.
- Links: <https://github.com/osu-cs290-f25/project-afterlife-metro>, <https://bit.ly/afterlife-metro>.
- Media: `afterlife-metro/{split-screen,puzzle-room,home,intro-memory,story-dialogue,instructions,instructions-scrolled,leaderboard,pause-menu}.webp`. Preserve human/ghost controls, narrative captions, and note that leaderboard names are test entries.
- Required existing credit: **Game art by Nour Alzahraa Alqattan.**

### Past — Dementia Risk Predictor

- Health/lifestyle survey machine-learning pipeline comparing classification models and feature importance for early dementia-risk screening.
- Contribution: data cleaning/preprocessing, training/evaluation, feature-importance analysis.
- Stack: Python, scikit-learn, Pandas, NumPy, Jupyter.
- Link: <https://github.com/allyytc/dementia-detector>. No dedicated media located.

### Future addition — Unwrap

Owner-approved future project scope; featured in the studio design corner. **Content pending verification.** No matching project or media was found in the inspected source tree/content. Description, personal role, dates, stack, links, results, status, and media remain unverified; do not fabricate placeholders as portfolio facts.

## Design work

Eleven Graphics items in source order; preserve captions, organizations, and exact filenames:

- Cookies & Clubs — Event Flyer · COE Student Council: `graphic-designs/Cookies & Clubs 2025 Flyer.png`.
- Cookies & Clubs — Social Promo · COE Student Council: `graphic-designs/Instagram post.png`.
- Donuts with the Dean — Event Flyer · COE Student Council: `graphic-designs/Final.png`.
- Donuts with the Dean — Social Promo · COE Student Council: `graphic-designs/dwd draft 2 (Instagram Post (45)).png`.
- First-Year Representatives — Recruitment Flyer · COE Student Council: `graphic-designs/FReps flyer.png`.
- Dam Proud Day — Collage · COE Student Council: `graphic-designs/Dam Proud.png`.
- Letting Off Steam — Event Flyer · Engineers' Week: `graphic-designs/letting off steam (Instagram Post (45)).png`.
- Startup Hub Kickoff — Social Promo · Startup Hub: `graphic-designs/Startup Hub - insta drafts.png`.
- Startup Hub Kickoff — Event Flyer · Startup Hub: `graphic-designs/maybe a flier design.png`.
- Graphic Designer — Recruitment · Startup Hub: `graphic-designs/Graphic Designer.png`.
- Startup Hub MU TV — Display Draft · Startup Hub: `graphic-designs/startup hub TV draft .png`.

Sticker collections:

- Engineers' Week 2026 (five): Gear Beaver, OSU, Post Stamp, Sleeping Beaver, Wrench, under `eweek-stickers/`; links to `eweek.html`.
- Innovation Jam 2026 (four): Lightbulb, Airplane, Rocket, Star; `ij-stickers/*-crop.png` and original named versions; links to `innovation-jam-2026.html`.
- BeaverHacks 2026 (six): three Attendee Designs, one Volunteer Design, two Team Designs; `bh-stickers/sticker-{1,9,10,11,12,13}-crop.png`, corresponding `Untitled_Artwork` originals; links to `beaverhacks-2026.html`.
- Additional Innovation Jam materials: staff/attendee/mentor/judge name tags; first/second/third award plaques under `ij-stickers/`; tote `ij-tote.png`. Event prose also mentions notebooks and gift boxes, but no distinct media files are identified for those.

## Community / clubs and organizations

Exact descriptions, ordered photo arrays, dates, and CTA objects are preserved in `reference/involvement.html.txt` (`orgsData`). Intro preserves 500+ event attendees, advocacy for 10K+ engineering students, and cross-functional collaboration.

- College of Engineering / Engineering Student Council: Vice President of Outreach, June 2025–Present. Voice for 10K+ students on curriculum/tuition and faculty decisions; outreach across 50+ organizations; helps allocate $200K+ with VP Finance; owns graphics, materials, merch; Engineers' Week, Donuts with the Dean, Cookies & Clubs. Photos: `cookies-clubs/` and `eweek/IMG_8728.jpg`. CTAs: Design Graphics and Engineers' Week.
- Startup Hub: Co-Founder, June 2025–Present. Founded OSU entrepreneurship community, branding and structure; partners College of Business, Oregon Startup Center, AI Collective; resources for 15K+ students; VC speakers/storytelling workshops; Innovation Jam '26; future conference funding aspirations. Photos: `sh-pics/`. CTAs: Design Graphics and Innovation Jam.
- Design for America: Project Lead, Jan 2026–Present. Directed 11-person interdisciplinary CDDC discovery/design/development team; chose project after meeting center director; continued after DFA term with teammates. Photos: `dfa/`. CTA: `projects.html#project-cddc`.
- BeaverHacks: Core & Marketing Team, June 2025–Present. Personal hackathon motivation; marketing/design/operations at Oregon's largest collegiate hackathon; 500+ participants, 24 hours; social campaigns, stickers, merch modeling, volunteers, logistics. Photos: `bh-merch/`, `bh-event/carousel/`, `bh-event/gp1.JPG`. CTA: BeaverHacks 2026.
- Artificial Intelligence Club: Project Officer, June 2025–Present. Revival first meeting 100+; weekly workshops across experience levels; NumPy tutorials, image classification, poker agents, Kaggle; ML lectures and community activities. Source says Marketing Lead “next year”; verify before treating as current. Photos: `ai-club/`. No CTA supplied.

## Event case studies

### BeaverHacks 2026

- Oregon's largest annual hackathon, hosted at OSU; 500+ students from across the country, 24 hours, teams up to four, multiple sponsor tracks; university/industry connection.
- Marketing: campaigns across 30+ universities, social content, sponsor co-branding.
- Design: six-sticker collection for 500+ attendees/volunteers/team, manufacturing logistics; modeled/promoted hoodies and merchandise, promotional sales content.
- Operations: led volunteers, check-in, logistics, attendee guidance across spaces, real-time support over the event.
- Media: `bh-event/` and `bh-event/carousel/` event galleries; `bh-merch/`; `bh-stickers/`; root `bh1.jpg`, `bh4.JPG`. Exact gallery order in the page snapshot.

### Innovation Jam 2026

- OSU/Willamette Valley student innovation and entrepreneurship day with pitches, workshops, networking. $1,500 cash prizes, inventOR advancement opportunity with $30,000 grants/awards; mentors/judges from VC, business, academia.
- Source says first complete student-organization ownership: inventOR budget, Startup Hub execution.
- Role: core-team operations/design, early planning, budget allocation, day-of registration/check-in/guidance/swag, presentation AV/scheduling, connections with founders/judges/organizers.
- Designed stickers, totes, notebooks, award plaques, judge/mentor gift boxes, name cards; hand screen-printed totes and self laser-engraved plaques; end-to-end production.
- Media: `innovation-26/`, `ij-stickers/`, `ij-tote.png`; four stickers, four name tags, three plaques, tote display.

### Engineers' Week 2026

- OSU College of Engineering's annual National Engineers Week celebration: week of workshops, panels, competitions, community, industry/alumni connections.
- VP Outreach owned marketing/design, created branding kit, flyers/social graphics, consistent physical/digital identity, campaigns/scheduling/announcements, event-team programming coordination, sticker design/production/delivery.
- Media: `eweek/`, `eweek-stickers/`, relevant `graphic-designs/` flyers; five sticker designs.

## Skills (static source categories preserved)

- Languages: Python, JavaScript, TypeScript, C++, SQL, MySQL, MariaDB, HTML/CSS, Dart. Preserve original categorization, even where database products are listed here.
- Frameworks & Libraries: React, Next.js, Node.js, Express, TailwindCSS, Flutter, React Native, PyTorch, scikit-learn, Pandas, NumPy, OpenCV.
- Tools & Platforms: Git, Drupal, WordPress, phpMyAdmin, Godot, Jupyter, Chrome Extensions API.
- Design: UI/UX Design, Graphic Design, UX Research, Figma, Canva.
- Leadership & Soft Skills: Project Management, Team Management, Public Speaking, Marketing, Leadership.
- Other: REST APIs, Data Structures & Algorithms.
- Project-specific technologies remain in the nine project entries and full source; do not discard them because they are absent from the general Skills section.

## Resume, contact, and links

- Resume: source path `allychen-resume2028-pm.pdf`, consistently referenced by static pages/nav. **Absent from the pinned recursive tree.** Its text and validity cannot be inventoried; do not substitute an older/generated reference.
- Email: `mailto:allyten08@gmail.com`.
- LinkedIn (static source): <https://linkedin.com/in/allyychen/>.
- GitHub: <https://github.com/allyytc>.
- Phone: `(503) 866-0073`, `tel:5038660073`.
- Every static page includes Contact and Resume links. Preserve direct access in the new app.
- Exact unique HTML links and quoted external URLs from the saved source files appear in [LINKS.md](LINKS.md), with source-file associations. Third-party targets were inventoried, not all independently validated.

## Verification queue and source discrepancies

- Resume PDF missing; prevents a verified working download and resume-text inventory, not foundation completion.
- Unwrap content pending verification; keep future scope with no invented facts.
- Static education says June 2028; prototype Hero says 2027, Skills says available June 2027, footer says 2027. Do not silently replace source history or publish prototype dates as current.
- Static LinkedIn is `/in/allyychen/`; prototype Contact is `/in/allychen`. Prefer the static reference pending verification; preserve both in history.
- Prototype Impact Studio entry says year 2025 and “+100% TRAFFIC”; static experience starts May 2026 and reports traffic analysis without that metric. Prototype ESC says “$200K+ funding secured” while static says helping allocate funds. Preserve differences; do not promote those stronger claims without verification.
- Prototype CDDC says “ADA compliant”; static describes compliance work/audit in progress. Prototype adds Motion Design to skills. Treat these as prototype claims requiring verification.
- Prototype project years: ER 2026, ComboCraft 2025, Impact 2025, CDDC 2026, Sally's 2025, Afterlife 2024, Dementia 2025. Static Afterlife repository name includes fall 2025; do not infer corrected dates. Prototype omits KO.rbit and Lantern; they must remain in the rebuilt portfolio.
- Existing project statistics, awards, healthcare problem statistics, and event metrics are source claims, not independently researched assertions in this setup phase.
- No repository-wide LICENSE file found. Existing photos/art need rights/provenance review before new publication; preserve credits, especially Afterlife Metro art attribution.
- Original source data and referenced media paths remain intact in historical snapshots/manifests. The new app currently contains only verified identity labels and email, not a completed migration or finished Quick View.

## Resume follow-up — 2026-10-27

The owner supplied `allychen-resume2028.pdf` from Downloads for the new portfolio. It is verified and copied unchanged to `public/files/allychen-resume2028.pdf`; printer, direct Resume and Quick View share its link. Earlier missing-file notes describe the pinned original repository, which remains untouched. No resume facts were used to silently rewrite historical portfolio copy.


## Phase 6A preservation audit — 2026-10-28

Read-only GitHub fetches of current `main` for all six static pages plus `projects.js` match the pinned snapshots apart from trailing whitespace trimmed by the connector; see `evidence/phase6a/source-checks.json`. All original inert source snapshots remain unchanged. `content-audit.json` records page text blocks, headings, DOM media/link references, project gallery metadata and script data without executing original code. `organizations-source.json` separately retains the five full organization records, including all ten description paragraphs, dates, ordered photographs and CTAs.

[MIGRATION_CHECKLIST.md](MIGRATION_CHECKLIST.md) and its machine-readable `migration-index.json` map 338 items, including every original media file (244), all six pages, nine original projects plus pending Unwrap, five organizations, three events, eleven graphics entries, 38 source gallery/array groups, six prototype references and profile/skills sections. Gallery groups retain overlapping source arrays rather than assuming they are distinct collections.

Only KO.rbit is a complete Phase 6A runtime migration. Its five original screenshots are copied byte-for-byte and checked against pinned Git blobs. Its six personal contributions, six features, full stack paragraph, original ten tags, description, summary, award, gallery order/captions, demo and three links are preserved. Other content remains as exact source snapshots and/or earlier partial prototype records, not silently promoted to complete migration. Devpost returns HTTP 403 to automated verification; its original URL is retained. GitHub and YouTube links resolve, which does not independently verify all original claims or guarantee video playback. The new lifecycle HTML in the IDE was not treated as authorization to edit another project.

## Owner-approved content changes after migration

Pinned source snapshots stay unchanged; these edits apply to the live typed content only.

- 2026-12-15 · Startup Hub story (`src/content/community.ts`, organization `startup`, second paragraph): the owner noted Innovation Jam '26 has already been held. "This year, we're organizing Innovation Jam '26 - one of OSU's flagship innovation events." → "We organized Innovation Jam '26 - one of OSU's flagship innovation events." The rest of the paragraph is unchanged. The organization regression test applies the same substitution when comparing against `docs/portfolio/evidence/phase6a/organizations-source.json`.
- 2026-12-18, Involvement intro (`communityOverview.intro`), owner asked to "fix up the writing": paragraph 1 "across" → "in", "advocate"/"ship" → "advocated"/"shipped" (parallel tense); paragraph 2 "Here are a few highlights from events, clubs, and collaborative projects I have led and helped organize!" → "Below are highlights from the events, clubs, and collaborative projects I've led and helped organize." Facts (500+ attendees, 10K+ engineering students, cross-functional teams) unchanged; the reference snapshot keeps the original.

- 2026-12-18 · Owner supplied replacement two-paragraph descriptions for all five organizations in `community.ts` (`esc`, `startup`, `dfa`, `beaverhacks`, `ai-club`). Applied verbatim to the shared descriptions used by both the overview club panels and full organization stories. AI Club's role is now `Marketing Lead & Former Project Officer`. Owner-confirmed updates include ESC Freshman Board leadership, Startup Hub's Entrepreneurship Club merger and Innovation Jam 2027 planning, DFA's audience split/current implementation stage, ongoing BeaverHacks contributions, and AI Club's 2025 revival and current Marketing Lead role. These supersede the earlier source wording for current display, including the historical “Marketing Lead next year” note; dates, media, links and pinned snapshots remain unchanged.

- 2026-12-18 · Owner changed Design for America’s role label (`organizations.dfa.role` in `community.ts`) from `Project Lead` to `Product Manager & Frontend Developer`, shared by the club tab, overview panel and full story. Description, dates and historical snapshots are unchanged.

- 2026-12-18 · Owner removed DFA’s eighth photo (`dfa/DSC00472.JPG`) from the displayed organization gallery. Removed its media entry from `organizations.dfa.media`, so overview, full story and generated text portfolio show the remaining seven photos. The original binary and pinned provenance remain preserved.

- 2026-12-18 · Owner requested a different photo for BeaverHacks organization gallery slot 9. Replaced `bh-event/gp1.JPG` with existing `bh-merch/1.jpg` (portrait from the event merchandise collection), preserving its media provenance and hashes. The event hero still uses `gp1.JPG`; source assets and pinned snapshots are unchanged.

- 2026-12-18 · Owner supplied replacement BeaverHacks 2026 event copy for About the Event, My Role, all three contribution columns, and Sticker Collection in `community.ts`. Applied verbatim; renamed Merch & Design to Merchandise & Design, Volunteer Coordination to Volunteer & Event Operations, and Sticker Designs to Sticker Collection. The event overview now follows the supplied annual 24-hour/around 500 students wording. The six sticker captions and alt texts describe the inspected artwork rather than filenames: Retro Computer Badge, Beaver Collectible Card, Volunteer Beaver Badge, Sleeping Beaver on a Desktop Computer, Beaver Handheld Game Console, and Event Ticket. All media IDs, files, ordering, hashes, layout and styling remain unchanged; pinned source snapshots preserve the historical copy. No em dashes were introduced.

- 2026-12-18 · Owner requested capitalizing “The” in the BeaverHacks heading: “About The Event.” Other event headings retain their wording.

- 2026-12-18 · Owner requested applying the current BeaverHacks presentation to Engineers’ Week and Innovation Jam. All three now use the shared `EventStory.tsx` layout. Their existing text, galleries, related graphics, media associations, ordering and external URLs are preserved. Overview summaries remain in typed content while the photo hero displays only the title. Photo strips contain 12 Engineers’ Week and 9 Innovation Jam photos; their manual artwork carousels retain 5 and 12 designs respectively. No source snapshots or asset binaries changed.

- 2026-12-18 · Owner removed the separate “Related event graphics” section from the Engineers’ Week event page. Its graphic remains in the Design content source and gallery; no asset was deleted.

- 2026-12-18 · Owner supplied replacement Engineers’ Week 2026 copy for About The Event, My Role, all three contribution columns, and Sticker Collection. Applied verbatim with the requested capitalized ‘The’ and renamed Sticker Designs heading. Existing gallery blocks, images, source metadata, layout and typography are preserved. No em dashes were introduced; historical wording remains in the pinned snapshots.

- 2026-12-18 · Owner requested separating Innovation Jam’s Design Showcase like the read-only reference page. The existing 12 media IDs retain their order, grouped into Stickers (4), Name Tags (4), Award Plaques (3), and Tote Bag (1). The first three have independent manual controls; the tote is static. Desktop uses two columns and phones stack the groups. No image, caption, source metadata or asset file was removed.

- 2026-12-18 · Owner supplied replacement Innovation Jam 2026 copy for About the Event, My Role and all three contribution columns, renaming Branding & Merch to Branding & Fabrication and Pitch Sessions to Pitch Sessions & Networking. Applied verbatim without em dashes. Existing photos, four showcase groups, media order and metadata, layout, colors and typography are preserved; pinned reference snapshots retain historical wording.

- 2026-12-18 · Owner changed the BeaverHacks organization role from “Core & Marketing Team” to “Marketing Lead.” The shared role field updates the club tab, selected panel and full story; description text remains unchanged.

- 2026-12-18 · Owner supplied shorter card-only descriptions for KO.rbit, ER Overwatch, ComboCraft, Lantern and Unwrap, stored in `src/content/projects.ts`. Unwrap’s card subtitle is owner-approved “CalHacks 13.0 · 2026.” Full case-study content and verification records remain unchanged. Hackathon cards omit their redundant numbered category badges, retain award titles and imagery, shrink naturally with the shorter copy, and keep bottom-aligned buttons. No em dashes were introduced.

- 2026-12-18 · Owner confirmed both QuackHacks awards should read “1st Place Overall.” Updated ComboCraft’s shared award label to “🏆 1st Place Overall, QuackHacks 2025”; ER Overwatch already uses “🏆 1st Place Overall, QuackHacks 2026.” This applies to cards and full project pages.

- 2026-12-18 · Owner supplied concise card-only titles, subtitles and descriptions for Impact Studio, Corvallis Daytime Drop-In Center, Sally’s Coffee Shop, Afterlife Metro and Dementia Risk Predictor in `projects.ts`. Card groups and filters are now Web Design & Development and Other Projects. All card buttons read View Project; redundant numbered badges are removed. Compact 2:1 image frames, padding and bottom-aligned buttons are shared across categories. Full case studies, URLs, images and attributions remain unchanged.

- 2026-12-18 · Owner removed the year from Unwrap’s card subtitle, which now reads “CalHacks 13.0.”

- 2026-12-19 · Owner supplied `/Users/ally/Downloads/lantern.png` for Lantern’s project-card header. Copied unchanged to `public/media/lantern/header.png`, added typed provenance and descriptive alt text, and selected it as the card thumbnail. Original project video and technical details remain unchanged. Local-use authorization and unresolved public licensing are recorded in `ASSET_MANIFEST.md`.

- 2026-12-19 · Owner supplied `/Users/ally/Downloads/korbit.png` for KO.rbit’s project-card header. Copied unchanged to `public/media/korbit-gal/header.png`, added typed provenance and alt text, and selected it as the card thumbnail. Existing project-page imagery, galleries, video and technical details remain unchanged. See `ASSET_MANIFEST.md`.
- 2026-12-19 · Owner asked to update ER Overwatch "the same way as KO.rbit" from `Jonjlim/Quack3-AJAE` README at `b89c1218fbbae787788fa00990e36417f1a444d6`. Description now follows the README "Why it's cool" paragraph plus the 71-project award line (the earlier "over 1,000 people die each year" problem framing remains in the pinned reference snapshot). My Role keeps the prior items and adds the README team-table focus (nurse command dashboard, check-in UI, MediaPipe fall detection with bounding boxes, Gemini triage-analysis integration). Tech Stack, Features, new Privacy Design and What We Learned sections, the OpenCV tag and a Demo link come from the same README. Interface screenshots now show as the hero carousel.
- 2026-12-19 · Owner removed the patient screen (`ero-gal/patient.webp`) from ER Overwatch's Interface carousel (file and record kept). The fall-alert screenshot is cropped in CSS to hide its baked-in black bars; the image file is unchanged.
- 2026-12-19 · ER Overwatch: owner logo is now the card thumbnail and first carousel slide; four owner screenshots (fall boxes, patient detail, case file, video check-in) added to the carousel; the two QuackHacks award photos moved from the Gallery section into the end of the carousel (Gallery section removed, images and records kept). See `ASSET_MANIFEST.md`.
- 2026-12-19 · Owner removed the "What We Learned" sections (KO.rbit and ER Overwatch, the only projects that had one). The source wording stays in each project's README.
- 2026-12-19 · Owner asked to update ComboCraft like KO.rbit and ER Overwatch, from `alwxngn/ComboCraft` README at `b6a753d51b5a9ef261aa80c6ae403b0b5f7f4fde`. Description follows the README "Why it's cool" paragraph (earlier "late-night what if" framing stays in the pinned reference snapshot). My Role keeps the prior items and adds Game UI and Spells and animations (README team table); the gesture-classification item now says the scikit-learn Random Forest was an offline experiment, because the README states the shipped game uses a rule-based browser classifier. Tech Stack, Features, a new Challenges section, the HTML5 Canvas tag and QuackHacks 2.0 / Demo links come from the same README. Interface screenshots now show as the hero carousel.
- 2026-12-19 · ComboCraft: the ten event photos moved from the Gallery section into the end of the hero carousel (15 slides). The Gallery section now holds only the event video, which starts muted (new optional `muted` flag on video media).
- 2026-12-19 · Owner removed slide 10 (`combocraft-event/DSC01846.JPG`) from the ComboCraft carousel (now 14 slides; file and record kept).

- 2026-12-19 owner request: ComboCraft's event video (`combocraft-event/MAH01763.MP4`, muted) is now the last slide of the interface carousel. The video-only `combocraft-gallery` "Gallery" section was removed; its media and caption are unchanged. The README at github.com/alwxngn/ComboCraft lists no separate gallery video, only the YouTube demo, which is already linked.
- 2026-12-19 · Owner removed the Challenges sections from KO.rbit and ComboCraft (the only projects that had one).
- 2026-12-19 · Owner asked to update Lantern from `alwxngn/Lantern-HackMIT2026` (README at `bb3ead872bd73d605654e4fc7499e077c7bb79ea`). The original Description is unchanged. "What we built" became Features (README feature list). Tech Stack is now a list by layer. My Role is new and comes from the owner's (`allyytc`) commit messages in that repo; pending owner confirmation. Tags gained Unitree Go2 and WebSockets.
- 2026-12-19 · Lantern: the owner provided a logo (now the card thumbnail and first carousel slide) and 16 screenshots and photos, which form the new hero carousel (17 slides). The YouTube demo moved to the Demo Video section. The old card photo record (`lantern-card-photo`) is kept but unused.
- 2026-12-19 · Owner asked to update Unwrap from `Jonjlim/calhacks2026` (README at `9147b22b4ca56520bec8e71b27045f8534d35f2c`). Replaced the earlier pending-verification sections (problem, product direction, source observations, planned journey, verification) with: README-based Description, How It Works, Tech Stack, Features, Privacy Design and a short Status (contributions simulated, no live checkout). Added GitHub and Devpost links and the README stack as tags. Presentation is now `software`, so the two existing development captures form the hero carousel. My Role comes from the owner's commits; pending owner confirmation. Earlier wording stays in git history.
- 2026-12-19 · Unwrap My Role rewritten from the owner's own description: nearly all of the UI, the animations (including the pencil-to-watercolor storybook sequence), all avatars modelled in Blender, the five Fetch.ai Gift Council members, the floating island, and the gift box and its animations. The owner has confirmed it, so it is no longer pending. Blender added to tags.
- 2026-12-19 · Owner removed the second Unwrap image (`unwrap-1`, the narrow proposal and shares capture) from the carousel. The file and its record are kept.
- 2026-12-19 · Unwrap: the owner asked for the 7 README screenshots from the repo; they now form the carousel, followed by the existing gift-map capture (8 slides), and gift-intro is the hero and thumbnail. The owner also removed the Privacy Design and Status sections.
- 2026-12-19 · Unwrap: the owner provided the demo video (YouTube WwnzUGnfdv0). It's added as a Demo Video section after Tech Stack and as a Demo link button.
- 2026-12-19 · New project, Out Here (`out-here`, Hackathon group), added at the owner's request from the `AndrewYin04/out-here` README at `0810d35c17c764e8450596aa5e1e1630de442eb2`. Sections: Description, My Role (from the owner's commits, pending confirmation), How It Works, Features, Tech Stack and Demo Video. Links: GitHub, Live Demo and Demo. 9 README screenshots form the carousel. Separately, the Design panel's Unwrap card no longer shows the outdated "Details pending verification" pill and sentence.
- 2026-12-19 · Out Here: the owner gave the event name as Meta Closer Together Hackathon (2026), so it's used for the eyebrow, card subtitle and description in place of the README's "Facebook Closer Together AI Hackathon". The owner also added 8 of their own screenshots (title card, 3D title, I'm free sheet, invite, pop-up pins, jacket find, photo caption, memories), placed after the 3D city image (17 slides).
- 2026-12-19 · Out Here Description rewritten with the owner's context: Meta's challenge for the hackathon was to build something new for Facebook that brings more young people onto the platform, and Out Here answers it by focusing on spontaneous plans.
- 2026-12-19 · Out Here My Role: added Animations, since the owner did all of the app's animations.
- 2026-12-19 · Out Here My Role: Muse to Muse now credits the owner with building the agent-to-agent communication as well as its animation.
- 2026-12-19 · Out Here: the owner removed the How It Works section.

## 2026-12-19 — Impact Studio rework and project filter (owner request)

- Impact Studio case study restructured to match the other projects: Description (old-site problem paragraph, now past tense, plus the original description), My Role (verbatim), Features (described from the owner's screenshots of the finished site), Tech Stack, a 14-slide hero screenshot carousel, and the two original wireframes in a separate Wireframes gallery.
- Removed the "Implementation in Progress" status, the "More coming soon…" note and the standalone Problem section. Presentation changed from web-ux to software. The link label "Site Progress" is now "Live Site" (https://impactstudio.oregonstate.edu/). The old impact-live media records are kept but no longer displayed.
- Removed the "Selected" filter from Browse Projects. `featuredProjectIds` remains exported in src/content/projects.ts but is unused.
- Follow-up: rewrote the Impact Studio overview, Description, Features and card description using the live site's public text. My Role now opens "As a Software Developer Intern," to match the approved role label; the rest of that paragraph is unchanged.
- Follow-up: My Role now opens with the owner statement that they led the complete redesign, every design choice on the site is theirs, and some graphics were made by the graphic design intern. The original paragraph follows in past tense. The overview now says "I led".
- Follow-up: the owner named their favourite features (the interactive iceberg, the homepage portfolio scroll section, the media page, and the whole site). These three now lead the Features list, and My Role mentions them.
- Follow-up: My Role now notes that Drupal was a struggle: the site sits within OSU's Drupal system and the owner had to learn the platform (owner statement).
- Follow-up: owner disliked the "bridge" wording, so the second My Role paragraph was rewritten in plainer language with the same facts.
- Follow-up: My Role now states the owner was the only web development intern (owner statement).
- Follow-up: owner asked to remove the "only web development intern" phrase; it has been reverted.
- Follow-up: owner asked to remove the Wireframes section. The wireframe media records are kept but no longer displayed.
- Follow-up: the wireframes are back as an "Original Wireframes" section-nav button that opens both wireframe images in a pop-up dialog (PopupGallery in Media.tsx; popupLabels map in CaseStudy.tsx). They are not shown inline on the page.

## 2026-12-19 — Remaining projects brought in line (owner request: "fix and update the rest of the projects")

All projects now use the same layout: Description, My Role, Features, Tech Stack, then media. Features now comes before Tech Stack on KO.rbit, ComboCraft, Lantern and ER Overwatch too.

- **Sally's POS** (allyytc/Sallys-POS README @ 4e77922): presentation is now software. Description, My Role and Features come from the README; My Role follows the README Team section.
  - Corrected counts: 15 endpoints and 5 stored procedures. The old text said "8+ REST API endpoints" and "4 stored procedures".
  - Tags now match the README stack. phpMyAdmin was dropped because the README doesn't list it.
- **Dementia Risk Predictor** (allyytc/dementia-detector README @ 26ed826; allyytc is the sole contributor): Description and Features now say clinical OASIS MRI data, a Random Forest, Streamlit and the README metrics.
  - The old text said "health and lifestyle survey data" and "comparing multiple classification models", which the README contradicts.
  - Added a Live App link. Tags NumPy and Jupyter were dropped because they aren't in the repo. The card description was updated.
- **Afterlife Metro** (osu-cs290-f25/project-afterlife-metro README @ d0ce06b): Description, Features and Tech Stack come from the README. Added a CS 290 Hall of Fame link. The screenshots are now the hero carousel.
  - **My Role was rewritten from allyytc's commits** (web UI and CSS, leaderboard database and API, pause menu, Godot integration, player 1 animation). The old text, "designed and implemented the event and character systems", isn't supported by the commits or the README's draft team table. **Needs owner confirmation.**
  - Nour Alzahraa Alqattan's game-art credit is kept.
- **CDDC**: the Problem paragraph was merged into Description, and "More coming soon…" was removed. The five wireframe sections are now one "Wireframes" button that opens a pop-up. The hero and card thumbnail are a new crop of the top of the home wireframe (public/media/cddc-wireframes/home-top.webp). The status pill is kept because the project is still in progress. The owner's text is unchanged.

## 2026-12-19 — Design Work page (owner requests)
- Removed the Featured Work band (the Unwrap card) and the hero's "See Featured Work" button. Unwrap is still reachable from Projects. The #design/unwrap deep link still opens it.
- Removed the remaining greens on the Design Work page: the card background and border, the dark-green link text (now the dialog ink colour everywhere) and the grey-green gallery tile background (now the cream card colour).
- Removed the Merchandise filter and its 13 items from the Design Work gallery (owner request). The entries remain in src/content/design-work.ts but are not displayed.
- Removed the Design Work section entirely (owner request).
  - Removed its tab, Quick View card and 3D easel/Unwrap-display/sketchbook hotspot. The 'design' interaction is now non-navigable with no objects.
  - #design and #design/unwrap now open Projects and the Unwrap case study.
  - Community "Designs →" links, which pointed at the old site's design-graphics section, are hidden.
  - DesignExperience, DesignGallery (still used by the sticker book) and design-work.ts are kept but not reachable as a section.
- Revised the same day: the owner kept the Design section, condensed.
  - Restored its tab, Quick View card ("Flyers, stickers & merch"), easel hotspot, #design route and the Community "Designs →" links.
  - The page is now the hero plus three manual carousels: Flyers, Stickers and Merch.
    - Flyers shows only the owner's picks: graphic-2 (Cookies & Clubs illustrated), graphic-6 (Dam Proud Day), graphic-8 (Startup Hub Kickoff invite) and graphic-9 (Startup Hub Kickoff agenda).
    - Stickers shows all 15 stickers; Merch shows all 13 merchandise photos.
  - The hero image is now the Cookies & Clubs illustrated flyer.
  - Removed from display: the filterable Gallery, the other Graphics and the Event materials. They stay in design-work.ts. The sticker book still uses DesignGallery, whose Merchandise filter was restored.
- Merch carousel (owner request), 10 slides:
  - Innovation Jam tote, then the attendee, mentor, judge and staff badges, then the 1st, 2nd and 3rd place plaques.
  - Then the new BeaverHacks jacket front and back mockups (design-work.ts entry "bh-jacket").
  - The BeaverHacks merch modeling photos are no longer shown. Their entries are kept.
- Merch now shows one badge (attendee) and one plaque (1st place), per owner: 5 slides total. Captions are "Name badge" and "Award plaque".
- Flyer and Merch carousel frames now shrink to each image's own size (up to 600px tall). The Stickers frame keeps its fixed size.
- Design page layout: Flyers (left) and Stickers (right) now sit side by side in a two-column row, which stacks below 900px. Merch stays full width below.
- The "Open the sticker book →" link now sits right-aligned on the Stickers title row.
- Removed the Design page hero box (title, intro, image and jump buttons). The page opens on the Flyers and Stickers row. The intro text still shows when the panel is embedded.
- Added a plain "Design Work" title and an owner-requested intro at the top of the Design pop-up: "A small sample of my design work, including flyers, stickers and merch I've made for campus organizations and events."
- Projects pop-up: added a Community-style hero (owner request) above Browse Projects.
  - Photo: the existing ER Overwatch QuackHacks 1st-place award photo (ero-gal/awards/IMG_2647.WEBP).
  - Title: "Projects". Intro (owner direction "explore my various projects"): "Explore my various projects, from award-winning hackathon builds to website redesigns and full-stack apps." plus "Open any project to see what it does, my role, the tech behind it, and demos and screenshots."
  - One "Browse Projects" button.
- Removed the Projects hero's "Browse Projects" button and the visible "Browse Projects" band heading (owner request). The heading stays as the band's screen-reader name.
- Moved the project category filters (All projects, Hackathon, Web Design & Development, Other Projects) into the Projects hero, at the bottom of the text column (owner request). SectionHero gained an optional "extra" slot for this.
- Projects: removed the stacked top margins in the cards box, and enlarged the hero filter buttons (50px tall, 15px text).
- Projects hero filters are now a 2x2 grid of equal buttons. On hover or keyboard focus each one plays a short jingle-and-tilt (about 0.4s) and rests slightly tilted. The animation is off when reduced motion is set.
- Project cards without a screenshot now show an original illustrated cover (src/components/ProjectCover.tsx): a coffee cup for Sally's Coffee Shop ("Point-of-sale · Loyalty · MySQL") and a brain-and-network icon for Dementia Risk Predictor ("Random Forest · Streamlit"). The art is hand-written inline SVG with no third-party assets; it is decorative and hidden from screen readers. It gives a small tilt on card hover when motion is allowed.
- Projects hero intro rewritten (owner asked for a better description): "From first-place hackathon builds to a university website that's now live, these are the things I've designed and built, often as both the designer and the developer." / "Filter by type, then open a project to see what we made, what I worked on, and how it came together."
- Projects hero intro replaced with the owner-chosen "personal and warm" option: "I love building things that people actually use. Here are some of my favorites, from weekend hackathon builds to full website redesigns."
- Reverted the Projects hero intro to the "From first-place hackathon builds…" version at the owner's choice.
- Projects hero intro merged with the owner's old-site wording (archived projects page): "A mix of first-place hackathon builds, class projects, and a university website that's now live, spanning full-stack web apps, computer vision, robotics, and UI/UX design." / "Click a card to see the full breakdown: what we built, what I worked on, and how it came together."
- Projects hero image is now the Unwrap gift-box island scene (unwrap-gift-intro), which the owner built. The owner wanted something more vibrant than the ER Overwatch award photo.
- Hero filter buttons enlarged: 62px tall, 18px text, grid up to 640px wide.
- Projects hero image is now the ComboCraft team presenting on stage (combocraft-event/DSC01845.JPG), zoomed to 1.3x on the podium (owner request). That photo was removed from the ComboCraft carousel, which now has 14 slides; its media record is kept.
- Fixed the Projects hero frame: the zoomed photo had pushed its own border out of view, so the border now sits on the photo's container.
- Restored DSC01845 to the ComboCraft carousel at slide 9 (owner request), back to 15 slides. It is also still the Projects hero image.
- Removed ComboCraft carousel slides 7 (DSC01841) and 9 (DSC01845), owner request; 13 slides now. DSC01845 remains the Projects hero, and both media records are kept.
- Design Work popup: replaced plain title header with a SectionHero (same style as Projects) using the Unwrap pencil-sketch image (unwrap-sketch-animation), owner request.
- Merch carousel: BeaverHacks jacket images (front, back) now shown first, owner request.
- Design Work hero: added a second line pointing UI/UX, animation and web design work to Projects, plus a 'View my projects →' button, owner request.
- Design Work: sticker book link moved from the Stickers band header to an 'Open the sticker book →' button in the hero, owner request.

- 2026-12-19 · Owner requested an actual sticker-book presentation with one collection per page, using supplied sticker sheets as composition references. The Stickers destination now opens the book directly: BeaverHacks (6), Startup Hub’s Innovation Jam (4), Engineers’ Week (5). `content/sticker-book.ts` groups the existing `design-work.ts` records without changing original titles, associations, media, captions, provenance or links. Existing source URLs and studio event stories remain reachable. No reference artwork was imported or copied; only original portfolio sticker assets are displayed.

- 2026-12-19 · Owner requested the sticker book as its own modal object without the portfolio menu, solid page backgrounds, looser sticker placement and smoother animated page turns. `StickerBookDialog` now handles the standalone presentation. Source artwork, captions, collection associations and original/studio event links remain unchanged. Page turns retain outgoing/incoming sheets during the animation; reduced motion remains immediate.

- 2026-12-19 · Owner reported overlapping stickers and slow, uneven turns. Sticker positions now leave non-intersecting rotated bounds across desktop, tablet and phone layouts. Turns are 400ms with a fixed incoming sheet and no fade/settling phase; idle and hover/focus image warmup reduce waiting. All 15 artwork files and collection links remain unchanged.

- 2026-12-19 · Owner removed the event-link footer from every sticker-book page, including Read the event story, View Event and the divider. Sticker artwork and captions are unchanged; original URLs remain preserved in typed source records.

## Owner-provided American Nuclear Society stickers — 2026-12-19

Three new owner-provided illustrations (TRIGA Reactor Pool, Radiation Survey, Crystal Lattice) are shared `design-work.ts` records under “American Nuclear Society”. They appear on a new fifth sticker-book page with that name (pale blue `sky` sheet) and in the Design page’s sticker carousel, like the other sticker sets. Titles and alt text describe the artwork only; no event, role or achievement claim is added.

## Owner-approved Startup Hub stickers — 2026-12-19

Three new owner-provided illustrations (Rocket Friends; Beaver at a Laptop; Idea, Build, Launch) are shared `design-work.ts` records under Startup Hub, shown on a separate Startup Hub sticker-book sheet. Existing Innovation Jam artwork remains on its own page. Source PNGs are retained; display copies trim transparent margins. This adds no event year or achievement claim.

- About text revision (2026-12-19, owner-requested): the three About paragraphs in `src/content/profile.ts` were reworded for clarity without new claims. Changes: “focus in Business Information Systems” → “minor in Business Information Systems” (matches the education record); “Web Developer Intern at OSU Impact Studio” → “Software Developer Intern at OSU Impact Studio” (approved role label); “shipping a nonprofit website” → “building a nonprofit website”; “learn from working teams” → “learn from the teams around me”; hackathon projects introduced with “Outside of work”. Original wording is preserved in the pinned reference snapshot.
- Experience revision (2026-12-19, owner-requested): Design for America title changed from “Project Lead & Web Developer” to “Project Manager & Frontend Developer” (owner-provided). Experience bullets in `src/content/profile.ts` were reworded for recruiters with the same facts and figures (11-person team, 50+ stakeholder needs, 350K+ views, nearly $50K event, 481 participants); current roles use present tense, completed work past tense; “contributing to” became “helped drive”; section label “Responsibilities” became “Highlights”. A second pass the same day removed the section label entirely at the owner’s request and tightened wording again (same facts; current Impact Studio and Design for America duties in present tense, the finished BeaverHacks event in past tense). The owner then added a new Impact Studio duty (owner-provided, 2026-12-19): “Conduct research and write reports for other Impact Studio initiatives.” It is not on the resume PDF yet. The owner confirmed the Impact Studio website redesign is finished (2026-12-19), so its bullet now reads “Led … now live” in past tense, matching the project card’s “Now live.” The resume PDF title was updated to match on 2026-12-19 (and the file renamed to `allychen-resume2028.pdf`); its bullet wording is unchanged.

## Cleaner popups (owner request, 2026-12-22)

- Design for America moved from Leadership and the clubs lists to Experience, titled "Project Manager & Front-End Developer" at the owner's request. Before: the same title in the Experience data and "Product Manager & Frontend Developer" in the clubs list. Its bullets, two-paragraph story, seven photos and project link are all kept, under Experience.
- The About popup shows the owner's sentences in their original order, with what is looked for and the interests as two short facts under the photo. Role, degree and school are said once, on the side card. The full three paragraphs stay in `profile.about` and in the text portfolio. The forest portrait is no longer on this page; the file and its record are kept.
- Left out of the Projects page: the instruction beginning "Click a card to see the full breakdown" and the heading "Browse Projects". The awards list that stood under the project cards is now in the house book; each card still shows its own award.
- The page heading "Design Work" is now "Design", as in the menu.
- Sticker book (owner request, 2026-12-23): the line under the book, "Existing owner artwork from the portfolio. Organization marks retain their respective rights.", is no longer shown. The rights notes stay in `ASSET_MANIFEST.md`.
- Opening and loading screen (owner request, 2026-12-23): removed the name on the loading screen, the line-heart-line ornament, and the lines "Out of the woods", "Home sweet burrow" and "Welcome to my studio". The last line now reads "Welcome to the studio". The name and subtitle stay on the first scene. The visible Resume and Contact buttons over the opening were removed; both stay in Quick View, in the house book and for keyboard users.
- Design for America title (owner request, 2026-12-23): now "Project Manager & Software Developer", as on the new resume; it was "Project Manager & Front-End Developer". Changed under Experience on the About page and in the text portfolio.
- Engineering Student Council title (owner request, 2026-12-23): now "VP of Marketing", 2024 - Present, as on the new resume; it was "Vice President of Outreach", June 2025 - Present. Changed on the Leadership page, under Experience on the About page, in the Engineers' Week story and in the text portfolio.

- Family Computer (owner request, 2026-12-24): new project page (`family-computer`, Games) and a new Experience entry, "Roblox Game Developer", December 2026 - Present. Wording drafted from the owner's notes and the live Roblox page; it says the game was built with AI help. The resume PDF does not list this role yet.
