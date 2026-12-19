// Owner-requested addition from the AndrewYin04/out-here README (2026-12-19).
import type { Project } from '../schema'
export const project: Project = {
  "id": "out-here",
  "title": "Out Here",
  "category": "hackathons",
  "presentation": "software",
  "overview": "A live map inside a Facebook-style app for plans you can join right now. Muse turns \"I'm free\" into a real plan with a friend, and a chance to meet people you don't know yet.",
  "recognition": [
    "Meta Closer Together Hackathon 2026"
  ],
  "technologies": [
    "Next.js",
    "TypeScript",
    "Tailwind CSS",
    "Supabase",
    "PostgreSQL",
    "MapLibre GL JS",
    "three.js",
    "Muse API",
    "Vitest",
    "Playwright",
    "Vercel"
  ],
  "heroMediaId": "out-here-hero-3d-city",
  "sections": [
    {
      "id": "description",
      "title": "Description",
      "blocks": [
        {
          "kind": "paragraph",
          "content": [
            "We built Out Here for the Meta Closer Together Hackathon 2026. Meta asked us to build something new for Facebook that would bring more young people onto the platform."
          ]
        },
        {
          "kind": "paragraph",
          "content": [
            "Our answer leans into spontaneity. Young adults don't always plan days ahead. You moved to a new city, you're three weeks into a new job, and you have 45 free minutes. You'd happily spend them with someone, but by the time a group chat answers, the time is gone. Find My shows where friends are, not who's free, and event apps are built for plans days ahead."
          ]
        },
        {
          "kind": "paragraph",
          "content": [
            "Out Here is a new tab in a working Facebook-style web app for plans you can join right now. Its loop is I'm free → Muse finds the plan → go together → photo → do it again, so a free moment turns into a real hangout with a friend, and a chance to meet people you don't know yet. The demo is seeded with about 60 fictional young adults in downtown San Francisco."
          ]
        }
      ],
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "owner statement in chat; AndrewYin04/out-here README"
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
                "text": "Animations",
                "emphasis": "strong"
              },
              " - made all of the app's animations, from Jolly's moves and thought bubbles to the zoom from the map into the 3D city and the Muse-to-Muse envelopes"
            ],
            [
              {
                "text": "Muse companion",
                "emphasis": "strong"
              },
              " - brought Jolly, the Muse character, to life: he walks beside you in 3D, thinks in cloud bubbles, narrates each step of a plan, and appears as the Muse button on every page"
            ],
            [
              {
                "text": "3D city",
                "emphasis": "strong"
              },
              " - moved the demo to downtown San Francisco with colorful Kenney city blocks, denser districts, lighting and shadows, and tuned the 3D camera"
            ],
            [
              {
                "text": "Muse to Muse",
                "emphasis": "strong"
              },
              " - built the agent-to-agent communication, where each friend's Muse carries the real ask to its person and brings the reply back, and animated it with envelopes passing between them and speech bubbles saying what each one says"
            ],
            [
              {
                "text": "Map and UI cleanup",
                "emphasis": "strong"
              },
              " - designed the Out Here dock and dashboard, calmer plan sheets, icons instead of emoji, and a seamless zoom from the map into 3D"
            ],
            [
              {
                "text": "README and screenshots",
                "emphasis": "strong"
              },
              " - wrote the project README and captured its product screenshots"
            ]
          ]
        }
      ],
      "source": {
        "repository": "AndrewYin04/out-here",
        "ref": "0810d35c17c764e8450596aa5e1e1630de442eb2",
        "path": "commits?author=allyytc"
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
                "text": "Find My for friends",
                "emphasis": "strong"
              },
              " - friends who share with you appear on a live map with status bubbles like \"craving dumplings\", and you control who sees you, how exact it is, and when it expires"
            ],
            [
              {
                "text": "I'm free",
                "emphasis": "strong"
              },
              " - tell Muse what you want in plain words, and it checks who's free, what's open, and what fits your time, then suggests or drafts a plan"
            ],
            [
              {
                "text": "Invite and go",
                "emphasis": "strong"
              },
              " - invites arrive like any Facebook invite, and seat counts update live on every screen"
            ],
            [
              {
                "text": "Marketplace pop-ups",
                "emphasis": "strong"
              },
              " - Muse matches nearby pop-up items to what each person cares about and explains why"
            ],
            [
              {
                "text": "Walk there together",
                "emphasis": "strong"
              },
              " - the map turns into a 3D city where you see your friend walking too"
            ],
            [
              {
                "text": "One photo together",
                "emphasis": "strong"
              },
              " - when everyone arrives, Muse captions the photo and saves it to a shared album"
            ],
            [
              {
                "text": "Do it again",
                "emphasis": "strong"
              },
              " - the group becomes a crew, and one tap asks Muse for the next plan that fits everyone"
            ]
          ]
        }
      ],
      "source": {
        "repository": "AndrewYin04/out-here",
        "ref": "0810d35c17c764e8450596aa5e1e1630de442eb2",
        "path": "README.md",
        "anchor": "what-it-does"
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
                "text": "App",
                "emphasis": "strong"
              },
              " - Next.js 15 with the App Router, TypeScript, and Tailwind CSS"
            ],
            [
              {
                "text": "Data and realtime",
                "emphasis": "strong"
              },
              " - Supabase Postgres, Storage, and Realtime Broadcast, with row-level security and an atomic join so the last seat can't be double-booked"
            ],
            [
              {
                "text": "Map",
                "emphasis": "strong"
              },
              " - MapLibre GL JS with OpenFreeMap tiles"
            ],
            [
              {
                "text": "3D city",
                "emphasis": "strong"
              },
              " - three.js with Kenney assets"
            ],
            [
              {
                "text": "AI",
                "emphasis": "strong"
              },
              " - Muse Ember, Spark, and Muse Image through the OpenAI SDK"
            ],
            [
              {
                "text": "Testing and hosting",
                "emphasis": "strong"
              },
              " - Vitest, Playwright, and Vercel"
            ]
          ]
        }
      ],
      "source": {
        "repository": "AndrewYin04/out-here",
        "ref": "0810d35c17c764e8450596aa5e1e1630de442eb2",
        "path": "README.md",
        "anchor": "tech-stack"
      }
    },
    {
      "id": "out-here-demo",
      "title": "Demo Video",
      "blocks": [
        {
          "kind": "media",
          "mediaId": "https://www.youtube.com/embed/5RyUiRBquXs"
        }
      ],
      "source": {
        "repository": "AndrewYin04/out-here",
        "ref": "0810d35c17c764e8450596aa5e1e1630de442eb2",
        "path": "README.md"
      }
    },
    {
      "id": "out-here-screenshots",
      "title": "Screenshots",
      "blocks": [
        {
          "kind": "gallery",
          "label": "out-here-screenshots",
          "mediaIds": [
            "out-here-hero-3d-city",
            "out-here-title-card",
            "out-here-whos-free-3d",
            "out-here-im-free-sheet",
            "out-here-invite-phone",
            "out-here-popup-pins",
            "out-here-found-jacket",
            "out-here-photo-caption",
            "out-here-memories-phone",
            "out-here-01-find-my-map",
            "out-here-02-friend-card",
            "out-here-05-muse-drafts-plan",
            "out-here-06-invite-arrives",
            "out-here-08-muse-find-jacket",
            "out-here-14-youre-all-here",
            "out-here-15-muse-caption",
            "out-here-17-do-it-again"
          ]
        }
      ],
      "source": {
        "repository": "AndrewYin04/out-here",
        "ref": "0810d35c17c764e8450596aa5e1e1630de442eb2",
        "path": "README.md",
        "anchor": "screenshots"
      }
    }
  ],
  "media": [
    {
      "id": "out-here-title-card",
      "kind": "image",
      "src": "media/out-here-gal/title-card.webp",
      "originalPath": "owner-upload/out-here-title-card.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/out-here-gal/title-card.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "Out Here title card over the San Francisco friend map: a new tab in Facebook, powered by Muse",
      "width": 1600,
      "height": 902,
      "sha256": "31d69a10c95f6e740d1b91fc6a4f41ea5a8b659c91e6572cdf9f1cc288673aa9"
    },
    {
      "id": "out-here-whos-free-3d",
      "kind": "image",
      "src": "media/out-here-gal/whos-free-3d.webp",
      "originalPath": "owner-upload/out-here-whos-free-3d.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/out-here-gal/whos-free-3d.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "Who's free right now? title over the 3D city street view, with your avatar and Jolly walking",
      "width": 1600,
      "height": 902,
      "sha256": "b8a2a3a4c7fbb87de67972af5d45294a633f378edde5b580c5e6bc695ea5a513"
    },
    {
      "id": "out-here-im-free-sheet",
      "kind": "image",
      "src": "media/out-here-gal/im-free-sheet.webp",
      "originalPath": "owner-upload/out-here-im-free-sheet.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/out-here-gal/im-free-sheet.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "I'm free sheet on the desktop map with time chips, activity picks, and a request for boba with someone nearby",
      "width": 1600,
      "height": 948,
      "sha256": "b34bdec153133d28cbcddd63a87b029709f334312540aa53ad6eb53a7aea189c"
    },
    {
      "id": "out-here-invite-phone",
      "kind": "image",
      "src": "media/out-here-gal/invite-phone.webp",
      "originalPath": "owner-upload/out-here-invite-phone.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/out-here-gal/invite-phone.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "Phone view of a boba invite arriving on the map with Accept and Decline",
      "width": 669,
      "height": 1400,
      "sha256": "15012f7ddd63fb4774ec2e0b365f6158494bdc89fe36dcdf69fbdf3cf66dcee1"
    },
    {
      "id": "out-here-popup-pins",
      "kind": "image",
      "src": "media/out-here-gal/popup-pins.webp",
      "originalPath": "owner-upload/out-here-popup-pins.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/out-here-gal/popup-pins.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "A seller's Campus Thrift Pop-Up on the map, surrounded by plan pins with open seats",
      "width": 1600,
      "height": 937,
      "sha256": "71bdc58836b75f0e27a74e4671d5b3d5fc0ed2885899630dde496132433fc700"
    },
    {
      "id": "out-here-found-jacket",
      "kind": "image",
      "src": "media/out-here-gal/found-jacket.webp",
      "originalPath": "owner-upload/out-here-found-jacket.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/out-here-gal/found-jacket.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "Desktop Muse find for a $20 vintage track jacket, explained as noticed, checked, and decided",
      "width": 1600,
      "height": 946,
      "sha256": "ef1760d7bb488ffde3a3dcbdd38f8d58347f389a0a2e7fe12fad7ba4ac8a19b2"
    },
    {
      "id": "out-here-photo-caption",
      "kind": "image",
      "src": "media/out-here-gal/photo-caption.webp",
      "originalPath": "owner-upload/out-here-photo-caption.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/out-here-gal/photo-caption.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "Muse writing a caption for the group's photo, saved to their shared memories",
      "width": 1600,
      "height": 943,
      "sha256": "5df9a4d393de2c6a32e16dd6d85b2e0a0075b005e4a86415d6961b2039b23909"
    },
    {
      "id": "out-here-memories-phone",
      "kind": "image",
      "src": "media/out-here-gal/memories-phone.webp",
      "originalPath": "owner-upload/out-here-memories-phone.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/out-here-gal/memories-phone.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "Phone Memories page with crews, their photo albums, and a button to get the group together again",
      "width": 674,
      "height": 1400,
      "sha256": "c4a0657022102cdfd11837fa488dc82021ddd7a2dad434c454a3e9b0554c5b7d"
    },
    {
      "id": "out-here-hero-3d-city",
      "kind": "image",
      "src": "media/out-here-gal/hero-3d-city.webp",
      "originalPath": "docs/screenshots/hero-3d-city.jpg",
      "source": {
        "repository": "AndrewYin04/out-here",
        "ref": "0810d35c17c764e8450596aa5e1e1630de442eb2",
        "path": "docs/screenshots/hero-3d-city.jpg"
      },
      "rights": "owner-local-rebuild",
      "alt": "Out Here's 3D San Francisco demo city, with colorful blocks, an Up next boba plan, your avatar, and the Free till 8:02 PM button",
      "width": 1600,
      "height": 900,
      "sha256": "53d35db3079fdf17f2311983826846758297bdcdea5071962ee9a9b66726d160"
    },
    {
      "id": "out-here-01-find-my-map",
      "kind": "image",
      "src": "media/out-here-gal/01-find-my-map.webp",
      "originalPath": "docs/screenshots/01-find-my-map.jpg",
      "source": {
        "repository": "AndrewYin04/out-here",
        "ref": "0810d35c17c764e8450596aa5e1e1630de442eb2",
        "path": "docs/screenshots/01-find-my-map.jpg"
      },
      "rights": "owner-local-rebuild",
      "alt": "Phone map of downtown San Francisco with friends' photos, plans showing open seats, and an I'm free button",
      "width": 480,
      "height": 1038,
      "sha256": "ed2e711e8ad4586aa8e6340b7b11005059ee42e794ca296d724547b24e6898cc"
    },
    {
      "id": "out-here-02-friend-card",
      "kind": "image",
      "src": "media/out-here-gal/02-friend-card.webp",
      "originalPath": "docs/screenshots/02-friend-card.jpg",
      "source": {
        "repository": "AndrewYin04/out-here",
        "ref": "0810d35c17c764e8450596aa5e1e1630de442eb2",
        "path": "docs/screenshots/02-friend-card.jpg"
      },
      "rights": "owner-local-rebuild",
      "alt": "A friend's card showing she's 7 minutes away, craving dumplings, and free after class, with a Want to hang button",
      "width": 480,
      "height": 1038,
      "sha256": "5b6d91843f1b3c24a91b5d59e917ccbe6dadc5db03b5dbc0ca559da2b9c62e26"
    },
    {
      "id": "out-here-05-muse-drafts-plan",
      "kind": "image",
      "src": "media/out-here-gal/05-muse-drafts-plan.webp",
      "originalPath": "docs/screenshots/05-muse-drafts-plan.jpg",
      "source": {
        "repository": "AndrewYin04/out-here",
        "ref": "0810d35c17c764e8450596aa5e1e1630de442eb2",
        "path": "docs/screenshots/05-muse-drafts-plan.jpg"
      },
      "rights": "owner-local-rebuild",
      "alt": "Muse drafts a quick boba plan with a friend, showing the place, time, walk, price, and how it checked 18 nearby places",
      "width": 480,
      "height": 1038,
      "sha256": "ada32e447dad38a1c6c3981a93b53c4974f6fd0830d450f265bf4ccc12cb4145"
    },
    {
      "id": "out-here-06-invite-arrives",
      "kind": "image",
      "src": "media/out-here-gal/06-invite-arrives.webp",
      "originalPath": "docs/screenshots/06-invite-arrives.jpg",
      "source": {
        "repository": "AndrewYin04/out-here",
        "ref": "0810d35c17c764e8450596aa5e1e1630de442eb2",
        "path": "docs/screenshots/06-invite-arrives.jpg"
      },
      "rights": "owner-local-rebuild",
      "alt": "The boba invite arriving on the friend's map with Accept and Decline buttons",
      "width": 480,
      "height": 1038,
      "sha256": "5a7c44355ac5362f7cf5775be12c709ccfa6056ce757f589d11102efcad4ffeb"
    },
    {
      "id": "out-here-08-muse-find-jacket",
      "kind": "image",
      "src": "media/out-here-gal/08-muse-find-jacket.webp",
      "originalPath": "docs/screenshots/08-muse-find-jacket.jpg",
      "source": {
        "repository": "AndrewYin04/out-here",
        "ref": "0810d35c17c764e8450596aa5e1e1630de442eb2",
        "path": "docs/screenshots/08-muse-find-jacket.jpg"
      },
      "rights": "owner-local-rebuild",
      "alt": "A Muse Marketplace find for a $20 vintage track jacket, explained as noticed, checked, and decided",
      "width": 480,
      "height": 1038,
      "sha256": "e8da7eed5075e111e4f75ea3e1c12a859414902ed3d35eaf2bce8d620b03fcac"
    },
    {
      "id": "out-here-14-youre-all-here",
      "kind": "image",
      "src": "media/out-here-gal/14-youre-all-here.webp",
      "originalPath": "docs/screenshots/14-youre-all-here.jpg",
      "source": {
        "repository": "AndrewYin04/out-here",
        "ref": "0810d35c17c764e8450596aa5e1e1630de442eb2",
        "path": "docs/screenshots/14-youre-all-here.jpg"
      },
      "rights": "owner-local-rebuild",
      "alt": "You're all here screen once both friends arrive, prompting them to take one photo together",
      "width": 480,
      "height": 1038,
      "sha256": "3062022f9774fb1c740b8e104cfe060e8e696e9263f56780cce0516369152ddf"
    },
    {
      "id": "out-here-15-muse-caption",
      "kind": "image",
      "src": "media/out-here-gal/15-muse-caption.webp",
      "originalPath": "docs/screenshots/15-muse-caption.jpg",
      "source": {
        "repository": "AndrewYin04/out-here",
        "ref": "0810d35c17c764e8450596aa5e1e1630de442eb2",
        "path": "docs/screenshots/15-muse-caption.jpg"
      },
      "rights": "owner-local-rebuild",
      "alt": "Muse writes a caption for the group photo and saves it to their shared memories",
      "width": 480,
      "height": 1038,
      "sha256": "f4db9a5cf90ce8112ca26e5e69da6bd094d8d454b55a96c9e7f548c10d90673f"
    },
    {
      "id": "out-here-17-do-it-again",
      "kind": "image",
      "src": "media/out-here-gal/17-do-it-again.webp",
      "originalPath": "docs/screenshots/17-do-it-again.jpg",
      "source": {
        "repository": "AndrewYin04/out-here",
        "ref": "0810d35c17c764e8450596aa5e1e1630de442eb2",
        "path": "docs/screenshots/17-do-it-again.jpg"
      },
      "rights": "owner-local-rebuild",
      "alt": "Memories page where Muse suggests the crew's next plan, dumplings before the rush",
      "width": 480,
      "height": 1038,
      "sha256": "34bb1100c491c3a3abd7f561a3c3be1af8b7195737cf35a14a683fce127c7a2d"
    },
    {
      "id": "https://www.youtube.com/embed/5RyUiRBquXs",
      "kind": "embed",
      "src": "https://www.youtube.com/embed/5RyUiRBquXs",
      "originalPath": "https://youtu.be/5RyUiRBquXs",
      "source": {
        "repository": "AndrewYin04/out-here",
        "ref": "0810d35c17c764e8450596aa5e1e1630de442eb2",
        "path": "README.md"
      },
      "rights": "review-required",
      "caption": "Out Here demo",
      "title": "Out Here demo",
      "watchURL": "https://www.youtube.com/watch?v=5RyUiRBquXs"
    }
  ],
  "links": [
    {
      "id": "link-0",
      "label": "GitHub",
      "href": "https://github.com/AndrewYin04/out-here",
      "kind": "github",
      "verification": "resolved"
    },
    {
      "id": "link-1",
      "label": "Live Demo",
      "href": "https://out-here-three.vercel.app",
      "kind": "live",
      "verification": "resolved"
    },
    {
      "id": "link-2",
      "label": "Demo",
      "href": "https://www.youtube.com/watch?v=5RyUiRBquXs",
      "kind": "demo",
      "verification": "resolved"
    }
  ],
  "source": {
    "repository": "AndrewYin04/out-here",
    "ref": "0810d35c17c764e8450596aa5e1e1630de442eb2",
    "path": "README.md"
  },
  "verification": {
    "status": "source-preserved",
    "notes": [
      "Content comes from the AndrewYin04/out-here README at 0810d35c17c764e8450596aa5e1e1630de442eb2. Every person in the app is fictional.",
      "My Role comes from the owner's (allyytc) commit messages, pending owner confirmation."
    ]
  }
}
