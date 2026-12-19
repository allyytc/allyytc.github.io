// Generated losslessly from pinned original source. See prepare_content_phase6a.py.
import type { Project } from '../schema'
export const korbit: Project = {
  "id": "korbit",
  "title": "KO.rbit",
  "category": "hackathons",
  "overview": "A real-time two-player lightsaber duel with no controller. A laptop webcam tracks your full body with MediaPipe Pose, and your phone becomes the saber.",
  "awards": [
    "🏆 1st Place SpaceXAI Track, DubHacks 2026"
  ],
  "technologies": [
    "React",
    "TypeScript",
    "JavaScript",
    "Three.js",
    "React Three Fiber",
    "Vite",
    "MediaPipe",
    "Node.js",
    "Socket.IO",
    "WebGL",
    "xAI Grok Voice",
    "Perceptron"
  ],
  "heroMediaId": "korbit-image-1",
  "sections": [
    {
      "id": "description",
      "title": "Description",
      "blocks": [
        {
          "kind": "paragraph",
          "content": [
            "KO.rbit is a real-time, two-player lightsaber duel with no controller. A laptop webcam tracks your full body with MediaPipe Pose, and your phone's motion sensors become the saber. Every swing, block, and step streams to a Node/Socket.IO server that decides each hit, so nobody can win by spoofing their camera feed. Before the fight, you fly a 3D cockpit through 31,266 real stars, exoplanets, galaxies, satellites, and SpaceX spacecraft, guided by LYRA, a voice copilot built on xAI's Grok Voice. Then planetary roulette sends you to Mars or Neptune, where the Mars arena is carved from NASA MOLA elevation data for Jezero Crater and the Neptune arena is modeled on its real atmosphere, since Neptune has no solid ground. We built it in about 24 hours at DubHacks 2026."
          ]
        }
      ],
      "source": {
        "repository": "dubhack26/KO.rbit",
        "ref": "fdf3c543b990a77c5a80af96f30877a5fb3fd7b7",
        "path": "README.md"
      }
    },
    {
      "id": "my-role",
      "title": "My Role",
      "blocks": [
        {
          "kind": "list",
          "items": [
            [
              {
                "text": "3D cockpit lobby",
                "emphasis": "strong"
              },
              " - the hub a pilot drops into, with the radar and ship console"
            ],
            [
              {
                "text": "Avatar creator",
                "emphasis": "strong"
              },
              " - the pilot’s avatar"
            ],
            [
              {
                "text": "Battle HUD",
                "emphasis": "strong"
              },
              " - the overlay on the live duel"
            ],
            [
              {
                "text": "Mars arena",
                "emphasis": "strong"
              },
              " - the Jezero Crater fight floor, built on NASA MOLA terrain"
            ],
            [
              {
                "text": "Neptune arena",
                "emphasis": "strong"
              },
              " - the duel scene modeled on Neptune’s atmosphere, since Neptune has no solid ground"
            ],
            [
              {
                "text": "Planetary roulette",
                "emphasis": "strong"
              },
              " - the spin that picks Mars or Neptune, then flies the match in"
            ],
            [
              {
                "text": "UI and animations",
                "emphasis": "strong"
              },
              " - the interface and motion across the game, from the onboarding flow to the scene transitions"
            ],
            [
              {
                "text": "Overall user experience",
                "emphasis": "strong"
              },
              " - how the whole journey fits together, from commissioning a pilot through the cockpit, roulette, and duel"
            ]
          ],
          "ordered": false
        }
      ],
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.html",
        "anchor": "project-korbit"
      }
    },
    {
      "id": "features",
      "title": "Features",
      "blocks": [
        {
          "kind": "list",
          "items": [
            [
              {
                "text": "Full-body duel",
                "emphasis": "strong"
              },
              " - MediaPipe Pose tracks the body at about 30 Hz and the phone streams saber aim at about 60 Hz, paired by QR code, with WASD and arrow keys as a fallback"
            ],
            [
              {
                "text": "Server-owned hits",
                "emphasis": "strong"
              },
              " - a Node and Socket.IO server owns health, stamina, guards, and every hit, checking blade collisions across 10 substeps of each 33 ms tick so fast swings can't pass through a guard"
            ],
            [
              {
                "text": "Fighting mechanics",
                "emphasis": "strong"
              },
              " - 100 HP, 15 damage per hit with 0.65 m knockback, stamina-limited steps, guard breaks and stuns, rematches, and a 15 s reconnect grace"
            ],
            [
              {
                "text": "Cockpit and roulette",
                "emphasis": "strong"
              },
              " - an animated onboarding and hyperspace jump into a 3D cockpit, then a planetary roulette that hands off to a travel cinematic and back into the live arena"
            ],
            [
              {
                "text": "Real Mars terrain",
                "emphasis": "strong"
              },
              " - the Mars floor is a 256×256 NASA MOLA crop of Jezero Crater"
            ],
            [
              {
                "text": "Catalog explorer",
                "emphasis": "strong"
              },
              " - 31,266 real stars, exoplanets, galaxies, satellites, and spacecraft, each with a searchable fact card, plus 1×, 60×, and 600× time-lapse"
            ],
            [
              {
                "text": "LYRA voice copilot",
                "emphasis": "strong"
              },
              " - xAI Grok Voice sessions using 60-second client secrets minted on the server, with a single read-only tool"
            ],
            [
              {
                "text": "KO replay",
                "emphasis": "strong"
              },
              " - an opt-in clip, with Perceptron picking highlights and the replay ending on the server-confirmed finishing blow"
            ],
            [
              {
                "text": "Tested",
                "emphasis": "strong"
              },
              " - 339 passing tests: 121 server and 218 web"
            ]
          ],
          "ordered": false
        }
      ],
      "source": {
        "repository": "dubhack26/KO.rbit",
        "ref": "fdf3c543b990a77c5a80af96f30877a5fb3fd7b7",
        "path": "README.md"
      }
    },
    {
      "id": "tech-stack",
      "title": "Tech Stack",
      "blocks": [
        {
          "kind": "list",
          "items": [
            [
              {
                "text": "Client",
                "emphasis": "strong"
              },
              " - React 19, TypeScript, Vite 7, Three.js, React Three Fiber with drei and postprocessing, and Motion"
            ],
            [
              {
                "text": "Body tracking and saber",
                "emphasis": "strong"
              },
              " - MediaPipe Tasks Vision (Pose) on the laptop, and phone motion sensors over HTTPS with QR pairing"
            ],
            [
              {
                "text": "Server",
                "emphasis": "strong"
              },
              " - Node.js 22, TypeScript, and Socket.IO 4.8"
            ],
            [
              {
                "text": "AI",
                "emphasis": "strong"
              },
              " - xAI Grok Voice (realtime) and Grok TTS for LYRA, and Perceptron Mk1.5 for replay highlights"
            ],
            [
              {
                "text": "Data",
                "emphasis": "strong"
              },
              " - Python importers for NASA, JPL, CelesTrak, and HYG catalogs"
            ],
            [
              {
                "text": "Testing",
                "emphasis": "strong"
              },
              " - Vitest for the web client and node --test for the server"
            ]
          ],
          "ordered": false
        }
      ],
      "source": {
        "repository": "dubhack26/KO.rbit",
        "ref": "fdf3c543b990a77c5a80af96f30877a5fb3fd7b7",
        "path": "README.md"
      }
    },
    {
      "id": "demo",
      "title": "Demo Video",
      "blocks": [
        {
          "kind": "media",
          "mediaId": "korbit-demo"
        }
      ],
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js",
        "anchor": "korbit-demo"
      }
    },
    {
      "id": "screenshots",
      "title": "Screenshots",
      "blocks": [
        {
          "kind": "gallery",
          "label": "KO.rbit screenshots",
          "mediaIds": [
            "korbit-image-1",
            "korbit-duel-challenge",
            "korbit-saturn-route",
            "korbit-mars-warp",
            "korbit-jezero-arrival",
            "korbit-saber-link",
            "korbit-saber-calibration",
            "korbit-arena-duel",
            "korbit-explore-mode",
            "korbit-flight-map",
            "korbit-venus-dissection",
            "korbit-image-5",
            "korbit-card-photo"
          ]
        }
      ],
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js",
        "anchor": "korbit-interface"
      }
    }
  ],
  "media": [
    {
      "id": "korbit-duel-challenge",
      "kind": "image",
      "src": "media/korbit-gal/duel-challenge.webp",
      "originalPath": "owner-upload/korbit-duel-challenge.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/korbit-gal/duel-challenge.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "KO.rbit cockpit with an incoming duel challenge from another pilot, with Decline and Accept buttons above a holographic globe",
      "width": 1600,
      "height": 1031,
      "sha256": "351d6d6bac8fac70346cfdd837eb46c5d3fea04b23d94b655c43ae74b937d2d5"
    },
    {
      "id": "korbit-saturn-route",
      "kind": "image",
      "src": "media/korbit-gal/saturn-route.webp",
      "originalPath": "owner-upload/korbit-saturn-route.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/korbit-gal/saturn-route.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "KO.rbit autonav route calibration screen scanning solar system destinations, with Saturn selected",
      "width": 1600,
      "height": 1029,
      "sha256": "caec36c2bee2f05d111255a4a4c748ed72e9b5853eb30c623e656d8107dd7d0e"
    },
    {
      "id": "korbit-mars-warp",
      "kind": "image",
      "src": "media/korbit-gal/mars-warp.webp",
      "originalPath": "owner-upload/korbit-mars-warp.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/korbit-gal/mars-warp.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "KO.rbit cockpit view warping toward Mars through streaking stars",
      "width": 1600,
      "height": 1019,
      "sha256": "5b140a249698a7fb53d9ff9f67665086012991869917c72e710d019f12f1e1f7"
    },
    {
      "id": "korbit-jezero-arrival",
      "kind": "image",
      "src": "media/korbit-gal/jezero-arrival.webp",
      "originalPath": "owner-upload/korbit-jezero-arrival.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/korbit-gal/jezero-arrival.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "KO.rbit arrival at the circular duel arena in Jezero Crater, Mars",
      "width": 1600,
      "height": 993,
      "sha256": "78f81bf2f2eca8664b69481feb5d2b139cb748a5626e964d92497112c040e1b7"
    },
    {
      "id": "korbit-saber-link",
      "kind": "image",
      "src": "media/korbit-gal/saber-link.webp",
      "originalPath": "owner-upload/korbit-saber-link.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/korbit-gal/saber-link.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "KO.rbit setup step 1: the laptop shows a QR code to link a phone as the saber, next to a room camera view of a player scanning it",
      "width": 1600,
      "height": 904,
      "sha256": "81e079443943fde9f8440ae0b3f1b0461745a9d08ba02de40becbcf342d69c1d"
    },
    {
      "id": "korbit-saber-calibration",
      "kind": "image",
      "src": "media/korbit-gal/saber-calibration.webp",
      "originalPath": "owner-upload/korbit-saber-calibration.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/korbit-gal/saber-calibration.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "KO.rbit saber calibration step asking the player to point to the right, with a tracked stick-figure preview and live camera feedback",
      "width": 1600,
      "height": 1029,
      "sha256": "b0159548892fc6cba57fc7334bc7b54e160a77b2d9f935a084f78a7180a97da7"
    },
    {
      "id": "korbit-arena-duel",
      "kind": "image",
      "src": "media/korbit-gal/arena-duel.webp",
      "originalPath": "owner-upload/korbit-arena-duel.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/korbit-gal/arena-duel.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "KO.rbit duel in the Mars arena with health and stamina bars, a block-clash callout and a live event log",
      "width": 1600,
      "height": 874,
      "sha256": "eaecff73e5cbd946255b76aaadda351ef319cdcc9d6a01f046f6ccc2272e5d37"
    },
    {
      "id": "korbit-explore-mode",
      "kind": "image",
      "src": "media/korbit-gal/explore-mode.webp",
      "originalPath": "owner-upload/korbit-explore-mode.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/korbit-gal/explore-mode.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "KO.rbit entering Explore mode near Earth, with zoom and view controls and the ship copilot",
      "width": 1600,
      "height": 1020,
      "sha256": "027391058835dd33b6343dafe9a534a5c1db7dab9a99e15605794caf3d117a14"
    },
    {
      "id": "korbit-flight-map",
      "kind": "image",
      "src": "media/korbit-gal/flight-map.webp",
      "originalPath": "owner-upload/korbit-flight-map.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/korbit-gal/flight-map.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "KO.rbit flight mode near Earth with the Sun, planets, the Moon and the ISS labelled",
      "width": 1600,
      "height": 1004,
      "sha256": "9b8a20e10dd084c81fca57d85386fbaf3dc6db7ba3f7622e317899855cf09065"
    },
    {
      "id": "korbit-venus-dissection",
      "kind": "image",
      "src": "media/korbit-gal/venus-dissection.webp",
      "originalPath": "owner-upload/korbit-venus-dissection.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/korbit-gal/venus-dissection.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "KO.rbit planetary archive showing a dissection of Venus into crust, mantle and iron core",
      "width": 1600,
      "height": 1035,
      "sha256": "24edd67152c8288e0c92c1528f8f133c9cc651e3a29c82e353d71d6f644dc3f3"
    },
    {
      "id": "korbit-card-photo",
      "kind": "image",
      "src": "media/korbit-gal/header.png",
      "originalPath": "owner-upload/korbit.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/korbit-gal/header.png"
      },
      "rights": "owner-local-rebuild",
      "alt": "KO.rbit space exploration view with Earth, a satellite and a Hubble Space Telescope information panel.",
      "caption": "KO.rbit spacecraft catalog and Earth exploration view",
      "width": 3420,
      "height": 2214,
      "sha256": "e9e1ea17f2b3d5ec130ecfa40f81ef1295fe8672f36f102fc28e8c429afec6b9"
    },
    {
      "id": "korbit-image-1",
      "kind": "image",
      "src": "media/korbit-gal/title.webp",
      "originalPath": "korbit-gal/title.webp",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js",
        "anchor": "korbit-interface"
      },
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/korbit-gal/title.webp",
      "gitBlob": "832ca5882377fe15c854f171f11a87e1af2db879",
      "rights": "owner-local-rebuild",
      "alt": "KO.rbit title screen on a starfield, with the prompt to begin a run",
      "caption": "KO.rbit title screen on a starfield, with the prompt to begin a run",
      "sha256": "988a86d674d7e5dcb186828d3726126a6dbdcc19e12cf727b69f17e164029b3d"
    },
    {
      "id": "korbit-image-2",
      "kind": "image",
      "src": "media/korbit-gal/cockpit.webp",
      "originalPath": "korbit-gal/cockpit.webp",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js",
        "anchor": "korbit-interface"
      },
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/korbit-gal/cockpit.webp",
      "gitBlob": "37bb97e82ef6d82a9124755056a3adcff45f10b7",
      "rights": "owner-local-rebuild",
      "alt": "KO.rbit 3D cockpit lobby, with a pilot at the console and a radar of nearby ships",
      "caption": "KO.rbit 3D cockpit lobby, with a pilot at the console and a radar of nearby ships",
      "sha256": "ad08810eb1f2f7d1df83c9f429a880f2f6191b57e8a15e0af4ef71697e0577a9"
    },
    {
      "id": "korbit-image-3",
      "kind": "image",
      "src": "media/korbit-gal/duel.webp",
      "originalPath": "korbit-gal/duel.webp",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js",
        "anchor": "korbit-interface"
      },
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/korbit-gal/duel.webp",
      "gitBlob": "0defc3dbe4bac0731726152f9fd6b12e5c76c3ba",
      "rights": "owner-local-rebuild",
      "alt": "KO.rbit saber duel in a rocky arena, with health and stamina on the battle HUD",
      "caption": "KO.rbit saber duel in a rocky arena, with health and stamina on the battle HUD",
      "sha256": "bcb9a773f9996293bed6b695cb2d737d7b698bc1e371ab24191b48e06abef252"
    },
    {
      "id": "korbit-image-4",
      "kind": "image",
      "src": "media/korbit-gal/mars-arena.webp",
      "originalPath": "korbit-gal/mars-arena.webp",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js",
        "anchor": "korbit-interface"
      },
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/korbit-gal/mars-arena.webp",
      "gitBlob": "bf1285454d5f02aee56fde4f611d4f9b1a06e4c7",
      "rights": "owner-local-rebuild",
      "alt": "KO.rbit Mars arena at Jezero Crater, with a landed ship and two pilots on the terrain",
      "caption": "KO.rbit Mars arena at Jezero Crater, with a landed ship and two pilots on the terrain",
      "sha256": "d61afa6a7890d141c7454668699e074cd82de1bffe53a9a509163de6f102ed30"
    },
    {
      "id": "korbit-image-5",
      "kind": "image",
      "src": "media/korbit-gal/solar-view.webp",
      "originalPath": "korbit-gal/solar-view.webp",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js",
        "anchor": "korbit-interface"
      },
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/korbit-gal/solar-view.webp",
      "gitBlob": "019325be9fb7c755e0bf886dd3ff690d73e79340",
      "rights": "owner-local-rebuild",
      "alt": "KO.rbit solar view of a banded planet, with the navigation menu open",
      "caption": "KO.rbit solar view of a banded planet, with the navigation menu open",
      "sha256": "ca49fb1214e587db9a8a3b4240923285c9e0ea297ceafa8b8f96bf0a1a29beb1"
    },
    {
      "id": "korbit-demo",
      "kind": "embed",
      "src": "https://www.youtube.com/embed/Ta64tj6uJc4",
      "title": "KO.rbit demo - DubHacks 2026",
      "caption": "KO.rbit demo - DubHacks 2026",
      "watchURL": "https://www.youtube.com/watch?v=Ta64tj6uJc4",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js",
        "anchor": "korbit-demo"
      },
      "originalPath": "https://www.youtube.com/embed/Ta64tj6uJc4",
      "rights": "review-required"
    }
  ],
  "links": [
    {
      "id": "github",
      "label": "GitHub",
      "href": "https://github.com/dubhack26/KO.rbit",
      "kind": "github",
      "verification": "resolved"
    },
    {
      "id": "devpost",
      "label": "Devpost",
      "href": "https://devpost.com/software/space-battles-aei3wz",
      "kind": "devpost",
      "verification": "blocked"
    },
    {
      "id": "demo",
      "label": "Demo",
      "href": "https://www.youtube.com/watch?v=Ta64tj6uJc4",
      "kind": "demo",
      "verification": "resolved"
    }
  ],
  "source": {
    "repository": "allyytc/allyytc.github.io",
    "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
    "path": "projects.html",
    "anchor": "project-korbit"
  },
  "verification": {
    "status": "source-preserved",
    "notes": [
      "Full source content; not an independent verification of the original award/technical claims."
    ]
  }
}
