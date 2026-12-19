import type { Project } from '../schema'
/** Local source observations and existing captures; unresolved claims remain pending. */
export const unwrap: Project = {
  "id": "unwrap",
  "title": "Unwrap",
  "category": "hackathons",
  "presentation": "software",
  "overview": "A multiplayer, AI-powered gift-discovery experience that brings everyone's memories together to find a more personal gift. We built it at Cal Hacks 13.0.",
  "technologies": [
    "Next.js",
    "React",
    "TypeScript",
    "Tailwind CSS",
    "React Three Fiber",
    "Three.js",
    "Blender",
    "Convex",
    "Fetch.ai uAgents",
    "Python",
    "Apify",
    "Moss",
    "ElevenLabs",
    "Zod"
  ],
  "heroMediaId": "unwrap-gift-intro",
  "media": [
    {
      "kind": "image",
      "id": "unwrap-0",
      "src": "media/unwrap/council-prod-final.png",
      "originalPath": "/Users/ally/Github/calhacks2026/work/screens/council-prod-final.png",
      "source": {
        "repository": "local calhacks2026 worktree",
        "ref": "0e3d7ab73e2c9a256cb831ca87814181a1391dc1 + local worktree",
        "path": "/Users/ally/Github/calhacks2026/work/screens/council-prod-final.png"
      },
      "sha256": "02c0caac2c634d1b687ba75cc540b3bcd698bf1bc0a8d417963a3d21e2dccd65",
      "rights": "review-required",
      "alt": "Unwrap development UI with gift islands, clue rings and five council companions",
      "caption": "Existing desktop development capture: gift-map UI and council companions. Public deployment and provider results are not independently verified."
    },
    {
      "kind": "image",
      "id": "unwrap-1",
      "src": "media/unwrap/robots-map-narrow-dock.png",
      "originalPath": "/Users/ally/Github/calhacks2026/work/screens/robots-map-narrow-dock.png",
      "source": {
        "repository": "local calhacks2026 worktree",
        "ref": "0e3d7ab73e2c9a256cb831ca87814181a1391dc1 + local worktree",
        "path": "/Users/ally/Github/calhacks2026/work/screens/robots-map-narrow-dock.png"
      },
      "sha256": "b901fe1054bc66dc1640130f7dd8a64c714cd32814436e091a0f486bbb58ea48",
      "rights": "review-required",
      "alt": "Unwrap narrow development UI showing a gift proposal, contribution shares and approval state",
      "caption": "Existing narrow development capture: proposal and review-shares UI. The original development issue indicator remains visible; this is not a production-readiness claim."
    },
    {
      "kind": "image",
      "id": "unwrap-gift-intro",
      "src": "media/unwrap-gal/gift-intro.webp",
      "originalPath": "public/screenshots/gift-intro.png",
      "source": {
        "repository": "Jonjlim/calhacks2026",
        "ref": "9147b22b4ca56520bec8e71b27045f8534d35f2c",
        "path": "public/screenshots/gift-intro.png"
      },
      "sha256": "efda387df67f47d5d2b4d138110514f668ca99c867dff816d93468d0800fe018",
      "rights": "owner-local-rebuild",
      "alt": "Storybook gift box tied with a coral ribbon and a Begin tag, on a floating island with a tower, castle, and windmill",
      "width": 1600,
      "height": 925
    },
    {
      "kind": "image",
      "id": "unwrap-sketch-animation",
      "src": "media/unwrap-gal/sketch-animation.webp",
      "originalPath": "public/screenshots/sketch-animation.png",
      "source": {
        "repository": "Jonjlim/calhacks2026",
        "ref": "9147b22b4ca56520bec8e71b27045f8534d35f2c",
        "path": "public/screenshots/sketch-animation.png"
      },
      "sha256": "2f811ff582f91b2f98ea748e7b6f9358611ca41c21228e3083ccdbf5d48f6dba",
      "rights": "owner-local-rebuild",
      "alt": "Pencil-sketch version of the floating island and gift box, before the scene fills with watercolor",
      "width": 1600,
      "height": 922
    },
    {
      "kind": "image",
      "id": "unwrap-gift-world",
      "src": "media/unwrap-gal/gift-world.webp",
      "originalPath": "public/screenshots/gift-world.png",
      "source": {
        "repository": "Jonjlim/calhacks2026",
        "ref": "9147b22b4ca56520bec8e71b27045f8534d35f2c",
        "path": "public/screenshots/gift-world.png"
      },
      "sha256": "0cb8e1998895bcf28a770ce99fc2897d85c0eaef179b1a07a791c9d78f1e6f5a",
      "rights": "owner-local-rebuild",
      "alt": "Floating-island gift world with the gift box tower, storybook avatars, council robots, and buttons to add memories and gift ideas",
      "width": 1600,
      "height": 923
    },
    {
      "kind": "image",
      "id": "unwrap-memory-onboarding",
      "src": "media/unwrap-gal/memory-onboarding.webp",
      "originalPath": "public/screenshots/memory-onboarding.png",
      "source": {
        "repository": "Jonjlim/calhacks2026",
        "ref": "9147b22b4ca56520bec8e71b27045f8534d35f2c",
        "path": "public/screenshots/memory-onboarding.png"
      },
      "sha256": "c3fd4449fbf8e3d7425eba55cccd851e9cb95ef54be7a8219c35a49a518f9a89",
      "rights": "owner-local-rebuild",
      "alt": "Memory onboarding beside the island, offering to type a thought, drop a photo, or get a nudge",
      "width": 1600,
      "height": 927
    },
    {
      "kind": "image",
      "id": "unwrap-budget-onboarding",
      "src": "media/unwrap-gal/budget-onboarding.webp",
      "originalPath": "public/screenshots/budget-onboarding.png",
      "source": {
        "repository": "Jonjlim/calhacks2026",
        "ref": "9147b22b4ca56520bec8e71b27045f8534d35f2c",
        "path": "public/screenshots/budget-onboarding.png"
      },
      "sha256": "94a70477da482bca19d11cf10ab553f7e7b56c0792573bbb35e01f9c86c88afd",
      "rights": "owner-local-rebuild",
      "alt": "Budget step asking what feels right for the gift, with a $20 to $80 range slider",
      "width": 1600,
      "height": 927
    },
    {
      "kind": "image",
      "id": "unwrap-ai-council-map",
      "src": "media/unwrap-gal/ai-council-map.webp",
      "originalPath": "public/screenshots/ai-council-map.png",
      "source": {
        "repository": "Jonjlim/calhacks2026",
        "ref": "9147b22b4ca56520bec8e71b27045f8534d35f2c",
        "path": "public/screenshots/ai-council-map.png"
      },
      "sha256": "5d559a021371fa461edbdc5ac3c753e136bdf8cc301a009c212179cb29a30914",
      "rights": "owner-local-rebuild",
      "alt": "The five AI Council robots reporting progress beside the zoomed-out ring map of gift islands",
      "width": 1600,
      "height": 925
    },
    {
      "kind": "image",
      "id": "unwrap-gift-reveal",
      "src": "media/unwrap-gal/gift-reveal.webp",
      "originalPath": "public/screenshots/gift-reveal.png",
      "source": {
        "repository": "Jonjlim/calhacks2026",
        "ref": "9147b22b4ca56520bec8e71b27045f8534d35f2c",
        "path": "public/screenshots/gift-reveal.png"
      },
      "sha256": "49a88aa82ea0447e358b72c3b10688cfd45fa0c16bbd8b458333492702c52dfc",
      "rights": "owner-local-rebuild",
      "alt": "Gift reveal with confetti, the chosen gift on a polaroid, and a panel to make a gift tag or plan contributions",
      "width": 1600,
      "height": 930
    },
    {
      "id": "https://www.youtube.com/embed/WwnzUGnfdv0",
      "kind": "embed",
      "src": "https://www.youtube.com/embed/WwnzUGnfdv0",
      "originalPath": "https://www.youtube.com/watch?v=WwnzUGnfdv0",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "owner statement in chat"
      },
      "rights": "review-required",
      "caption": "Unwrap demo - Cal Hacks 13.0",
      "title": "Unwrap demo - Cal Hacks 13.0",
      "watchURL": "https://www.youtube.com/watch?v=WwnzUGnfdv0"
    }
  ],
  "links": [
    {
      "id": "link-0",
      "label": "GitHub",
      "href": "https://github.com/Jonjlim/calhacks2026",
      "kind": "github",
      "verification": "resolved"
    },
    {
      "id": "link-1",
      "label": "Devpost",
      "href": "https://devpost.com/software/unwrap-y7w16s",
      "kind": "live",
      "verification": "resolved"
    },
    {
      "id": "link-2",
      "label": "Demo",
      "href": "https://www.youtube.com/watch?v=WwnzUGnfdv0",
      "kind": "demo",
      "verification": "resolved"
    }
  ],
  "source": {
    "repository": "Jonjlim/calhacks2026",
    "ref": "9147b22b4ca56520bec8e71b27045f8534d35f2c",
    "path": "README.md"
  },
  "verification": {
    "status": "source-preserved",
    "notes": [
      "Description, features, tech stack and status come from the Jonjlim/calhacks2026 README at 9147b22b4ca56520bec8e71b27045f8534d35f2c.",
      "My Role follows the owner's own description of their work (2026-12-19), backed by their commits in that repository.",
      "The README states contributions are simulated; there is no live checkout."
    ]
  },
  "sections": [
    {
      "id": "description",
      "title": "Description",
      "blocks": [
        {
          "kind": "paragraph",
          "content": [
            "One friend remembers the hobby someone picked up last month. Another knows what they already own. Someone else remembers a wish they mentioned once. On their own these fragments are easy to miss, but together they show what would make a gift meaningful."
          ]
        },
        {
          "kind": "paragraph",
          "content": [
            "Unwrap brings those perspectives into a shared, hand-painted 3D storybook world. Friends add memories and ideas, AI agents interpret the clues and research real products, and the group explores, compares, and chooses together. With the recipient's explicit permission, an optional Gift Twin can surface preferences from messages they sent, without showing their private conversations to the group."
          ]
        },
        {
          "kind": "paragraph",
          "content": [
            "We built it at Cal Hacks 13.0 in October 2026."
          ]
        }
      ],
      "source": {
        "repository": "Jonjlim/calhacks2026",
        "ref": "9147b22b4ca56520bec8e71b27045f8534d35f2c",
        "path": "README.md"
      }
    },
    {
      "id": "my-role",
      "title": "My Role",
      "blocks": [
        {
          "kind": "list",
          "ordered": false,
          "items": [
            [
              {
                "text": "UI",
                "emphasis": "strong"
              },
              " - designed and built nearly all of the interface, from the opening title screen and QR invitation to the room, the phone controller, the Book of Possibilities, budgets, and the finale"
            ],
            [
              {
                "text": "Animations",
                "emphasis": "strong"
              },
              " - made the animations, including the storybook sequence where a pencil sketch fills with watercolor, the cinematic intro, and the Great Gift Convergence reveal"
            ],
            [
              {
                "text": "Avatars",
                "emphasis": "strong"
              },
              " - created all the storybook avatars in Blender"
            ],
            [
              {
                "text": "Fetch.ai Gift Council",
                "emphasis": "strong"
              },
              " - created the five council members, Courier, Archivist, Muse, Scout, and Keeper, along with their animated robot characters and live thought bubbles"
            ],
            [
              {
                "text": "Floating island",
                "emphasis": "strong"
              },
              " - built the island world and the explorable sky map, with orbit, tilt, zoom, pan, theme islands, skies, and magical trails"
            ],
            [
              {
                "text": "Gift box",
                "emphasis": "strong"
              },
              " - made the gift box and its animations, including the ribbon untying and the present bursting outward"
            ],
            [
              {
                "text": "README and screenshots",
                "emphasis": "strong"
              },
              " - wrote and organized the project README and its screenshots"
            ]
          ]
        }
      ],
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "owner statement in chat"
      }
    },
    {
      "id": "how-it-works",
      "title": "How It Works",
      "blocks": [
        {
          "kind": "list",
          "ordered": true,
          "items": [
            [
              {
                "text": "Bring everyone together",
                "emphasis": "strong"
              },
              " - create a gift room and invite friends from their phones with a link or QR code"
            ],
            [
              {
                "text": "Share different sides of the recipient",
                "emphasis": "strong"
              },
              " - add memories, wishes, photos, and ideas, and review any AI-suggested clues before publishing"
            ],
            [
              {
                "text": "Connect the clues",
                "emphasis": "strong"
              },
              " - the AI Council interprets what's shared and researches sourced gift options, and the optional Gift Twin adds the recipient's own perspective"
            ],
            [
              {
                "text": "Explore and compare",
                "emphasis": "strong"
              },
              " - find connections on the floating-island map, then browse products together in the Book of Possibilities"
            ],
            [
              {
                "text": "Decide together",
                "emphasis": "strong"
              },
              " - select a gift, set private contribution limits, approve the proposal, and celebrate in an animated finale"
            ]
          ]
        }
      ],
      "source": {
        "repository": "Jonjlim/calhacks2026",
        "ref": "9147b22b4ca56520bec8e71b27045f8534d35f2c",
        "path": "README.md",
        "anchor": "how-it-works"
      }
    },
    {
      "id": "features",
      "title": "Features",
      "blocks": [
        {
          "kind": "list",
          "ordered": false,
          "items": [
            [
              {
                "text": "Gift Twin",
                "emphasis": "strong"
              },
              " - with one-time consent, a companion reads only the recipient's sent iMessages into a private vault that deletes itself after 24 hours, then posts gift insights, votes on friends' ideas, and flags things they already own"
            ],
            [
              {
                "text": "Living storybook world",
                "emphasis": "strong"
              },
              " - a pencil sketch fills with watercolor and becomes a 3D floating-island map, with memories on the outside, themes in the middle, gifts inside, and the box at the center, plus live named cursors"
            ],
            [
              {
                "text": "Evidence-backed clues",
                "emphasis": "strong"
              },
              " - an AI extractor proposes clues from messages and photos, each contributor reviews them privately, and every recommendation can trace back to the memories behind it"
            ],
            [
              {
                "text": "Real products",
                "emphasis": "strong"
              },
              " - Apify research returns listings with a source link, an observed price, and a timestamp, and the model never invents products, links, or prices"
            ],
            [
              {
                "text": "Fetch.ai Gift Council",
                "emphasis": "strong"
              },
              " - Courier, Archivist, Muse, Scout, and Keeper coordinate research, enforce budgets, and drop anything the person owns or dislikes, animating the council characters on the map"
            ],
            [
              {
                "text": "Steering and budgets",
                "emphasis": "strong"
              },
              " - drag ideas toward the box to support them, set a private contribution limit, and approve a fresh proposal whenever the gift or shares change"
            ],
            [
              {
                "text": "Moss, the room guide",
                "emphasis": "strong"
              },
              " - a narrator that nudges the group when it's stuck, with ElevenLabs narration"
            ],
            [
              {
                "text": "Book of Possibilities",
                "emphasis": "strong"
              },
              " - a sketch-to-watercolor catalogue of researched listings to save, pass on, or select"
            ],
            [
              {
                "text": "Reveal and gift tag",
                "emphasis": "strong"
              },
              " - a short storybook replays what the room did, and an optional QR gift tag shows the recipient a private-detail-free version of the story"
            ]
          ]
        }
      ],
      "source": {
        "repository": "Jonjlim/calhacks2026",
        "ref": "9147b22b4ca56520bec8e71b27045f8534d35f2c",
        "path": "README.md",
        "anchor": "key-features"
      }
    },
    {
      "id": "tech-stack",
      "title": "Tech Stack",
      "blocks": [
        {
          "kind": "list",
          "ordered": false,
          "items": [
            [
              {
                "text": "Frontend",
                "emphasis": "strong"
              },
              " - Next.js 16, React 19, TypeScript, Tailwind CSS 4"
            ],
            [
              {
                "text": "3D and motion",
                "emphasis": "strong"
              },
              " - React Three Fiber, drei, three.js, Motion"
            ],
            [
              {
                "text": "Backend and realtime",
                "emphasis": "strong"
              },
              " - Convex queries, mutations, actions, scheduler, and file storage, with Convex Auth"
            ],
            [
              {
                "text": "AI",
                "emphasis": "strong"
              },
              " - an OpenAI-compatible model with Zod-validated structured outputs"
            ],
            [
              {
                "text": "Agents",
                "emphasis": "strong"
              },
              " - five Fetch.ai uAgents in Python, on Agentverse and ASI:One"
            ],
            [
              {
                "text": "Memory and voice",
                "emphasis": "strong"
              },
              " - Moss semantic retrieval and voice, LiveKit, ElevenLabs"
            ],
            [
              {
                "text": "Research",
                "emphasis": "strong"
              },
              " - Apify for Google Shopping, Google Trends, and TikTok search"
            ],
            [
              {
                "text": "Hosting",
                "emphasis": "strong"
              },
              " - Vercel, Convex Cloud, and Render"
            ]
          ]
        }
      ],
      "source": {
        "repository": "Jonjlim/calhacks2026",
        "ref": "9147b22b4ca56520bec8e71b27045f8534d35f2c",
        "path": "README.md",
        "anchor": "tech-stack"
      }
    },
    {
      "id": "unwrap-demo",
      "title": "Demo Video",
      "blocks": [
        {
          "kind": "media",
          "mediaId": "https://www.youtube.com/embed/WwnzUGnfdv0"
        }
      ],
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "owner statement in chat"
      }
    },
    {
      "id": "unwrap-ui",
      "title": "Development UI",
      "blocks": [
        {
          "kind": "gallery",
          "label": "unwrap-screenshots",
          "mediaIds": [
            "unwrap-gift-intro",
            "unwrap-sketch-animation",
            "unwrap-gift-world",
            "unwrap-memory-onboarding",
            "unwrap-budget-onboarding",
            "unwrap-ai-council-map",
            "unwrap-gift-reveal",
            "unwrap-0"
          ]
        }
      ]
    }
  ]
}
