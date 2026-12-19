// Extracted from pinned source; regenerate with migrate_projects_phase6b.py.
import type { Project } from '../schema'
export const project: Project = {
  "id": "lantern",
  "title": "Lantern",
  "category": "hackathons",
  "presentation": "software",
  "overview": "A Unitree Go2 companion for someone living with dementia, with a caregiver app for voice check-ins, Night Watch alerts, and a map of the home. We built it at HackMIT 2026.",
  "technologies": [
    "React",
    "TypeScript",
    "Vite",
    "Tailwind CSS",
    "Python",
    "FastAPI",
    "Deepgram",
    "ElevenLabs",
    "Twilio",
    "DimOS",
    "Unitree Go2",
    "WebSockets"
  ],
  "sections": [
    {
      "id": "description",
      "title": "Description",
      "blocks": [
        {
          "kind": "paragraph",
          "content": [
            "Lantern is a robot companion for someone living with dementia, and a link for the family members who look after them. We built the prototype in 24 hours at HackMIT 2026 (September 19–20). The idea came from a teammate’s grandmother. After the family dog was no longer at home, she was alone for much of the day, and she did not want to wear a location tracker."
          ]
        },
        {
          "kind": "paragraph",
          "content": [
            "The phone is the microphone and speaker. She talks to Lantern instead of using a screen. For the family, a web app shows how she is doing, plays check-ins aloud, and sends alerts if she moves into a place the caregivers marked as dangerous."
          ]
        }
      ],
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.html",
        "anchor": "project-lantern"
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
                "text": "Caregiver portal redesign",
                "emphasis": "strong"
              },
              " - rebuilt the portal around a home scene and a tab island, then a phone frame, people and routine onboarding, a single progress bar, and calmer form styling"
            ],
            [
              {
                "text": "Check-in experience",
                "emphasis": "strong"
              },
              " - reworked caregiver check-ins into a chat with a household picker, and moved phone pairing QR codes into Settings"
            ],
            [
              {
                "text": "Night Watch",
                "emphasis": "strong"
              },
              " - made Night Watch a real on/off toggle for the zones, renamed zone types to Warning and Danger, and fixed the switch when the WebSocket drops"
            ],
            [
              {
                "text": "Danger-zone speech",
                "emphasis": "strong"
              },
              " - had Lantern speak to the patient through the paired phone when they near a danger zone"
            ],
            [
              {
                "text": "Demo flow",
                "emphasis": "strong"
              },
              " - built the scripted demo walk, zone-aware status, live tracking, emergency contacts, and a dev menu beside the phone"
            ],
            [
              {
                "text": "Branding",
                "emphasis": "strong"
              },
              " - brought the new Lantern logo into the app's teal palette"
            ]
          ]
        }
      ],
      "source": {
        "repository": "alwxngn/Lantern-HackMIT2026",
        "ref": "bb3ead872bd73d605654e4fc7499e077c7bb79ea",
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
                "text": "Caregiver portal",
                "emphasis": "strong"
              },
              " - onboarding, household check-ins, a daily routine, Night Watch, a 2D zone map, a 3D point-cloud viewer, alerts, and an activity timeline"
            ],
            [
              {
                "text": "Paired phone",
                "emphasis": "strong"
              },
              " - QR pairing, ElevenLabs playback of a check-in, and a five-second reply transcribed with Deepgram"
            ],
            [
              {
                "text": "Check-in flags",
                "emphasis": "strong"
              },
              " - words such as “help”, “pain”, and “scared” flag the transcript for the caregiver"
            ],
            [
              {
                "text": "Robot requests",
                "emphasis": "strong"
              },
              " - spoken phrases can walk, follow, return home, stop, or play Go2 actions such as sit, wave, dance, and flip"
            ],
            [
              {
                "text": "Companion skills",
                "emphasis": "strong"
              },
              " - named locations, person follow, guided routes, danger-zone geometry, object-location memory, and room mapping"
            ],
            [
              {
                "text": "Night Watch",
                "emphasis": "strong"
              },
              " - zone and tracking events move the robot from attend to lead to escalate, and alerts can escalate to Twilio SMS and calls until a caregiver acknowledges"
            ],
            [
              {
                "text": "Hardware-free demo",
                "emphasis": "strong"
              },
              " - a mock spine runs the bus, state machine, and cloud bridge without the robot"
            ]
          ]
        }
      ],
      "source": {
        "repository": "alwxngn/Lantern-HackMIT2026",
        "ref": "bb3ead872bd73d605654e4fc7499e077c7bb79ea",
        "path": "README.md",
        "anchor": "features"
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
                "text": "Portal",
                "emphasis": "strong"
              },
              " - React 19, TypeScript, Vite, Tailwind CSS 4, React Router"
            ],
            [
              {
                "text": "Cloud API",
                "emphasis": "strong"
              },
              " - FastAPI, Uvicorn, and Pydantic, with a JSONL event log and an in-memory projection"
            ],
            [
              {
                "text": "Voice",
                "emphasis": "strong"
              },
              " - Deepgram transcription and ElevenLabs speech, mounted on the cloud app"
            ],
            [
              {
                "text": "Bus and orchestrator",
                "emphasis": "strong"
              },
              " - a FastAPI pub/sub hub over WebSockets and a Python state machine"
            ],
            [
              {
                "text": "Robot",
                "emphasis": "strong"
              },
              " - DimOS skills on a Unitree Go2, called through MCP bridges"
            ],
            [
              {
                "text": "Notifications",
                "emphasis": "strong"
              },
              " - Twilio SMS and phone calls"
            ]
          ]
        },
        {
          "kind": "paragraph",
          "content": [
            "The phone does not talk to the robot directly. It goes through our cloud app and the bus."
          ]
        }
      ],
      "source": {
        "repository": "alwxngn/Lantern-HackMIT2026",
        "ref": "bb3ead872bd73d605654e4fc7499e077c7bb79ea",
        "path": "README.md",
        "anchor": "tech-stack"
      }
    },
    {
      "id": "lantern-screenshots",
      "title": "Screenshots",
      "blocks": [
        {
          "kind": "gallery",
          "label": "lantern-screenshots",
          "mediaIds": [
            "lantern-logo",
            "lantern-onboarding",
            "lantern-paint-zones",
            "lantern-rerun-map",
            "lantern-3d-scan",
            "lantern-warning-zone",
            "lantern-left-house-alert",
            "lantern-call-contacts",
            "lantern-live-location",
            "lantern-street-follow",
            "lantern-sidewalk-meet",
            "lantern-sidewalk-walk",
            "lantern-driveway-follow",
            "lantern-check-in",
            "lantern-routine",
            "lantern-robot-greeting",
            "lantern-kitchen-walk"
          ]
        }
      ],
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/lantern-gal"
      }
    },
    {
      "id": "lantern-demo",
      "title": "Demo Video",
      "blocks": [
        {
          "kind": "media",
          "mediaId": "https://www.youtube.com/embed/UiwDwaL6978"
        }
      ],
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js",
        "anchor": "lantern-demo"
      }
    }
  ],
  "media": [
    {
      "id": "lantern-logo",
      "kind": "image",
      "src": "media/lantern-gal/logo.webp",
      "originalPath": "owner-upload/lantern-logo.jpg",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/lantern-gal/logo.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "Lantern logo: a lamppost lantern beside a cartoon puppy peeking over the wordmark, on a teal background with paw prints",
      "width": 918,
      "height": 476,
      "sha256": "f6f73a94e3ceeed5619b947af625b5c2ca01c523b96d2c6c228a2abfd16f822f"
    },
    {
      "id": "lantern-onboarding",
      "kind": "image",
      "src": "media/lantern-gal/onboarding.webp",
      "originalPath": "owner-upload/lantern-onboarding.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/lantern-gal/onboarding.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "Lantern onboarding step 1 of 5, asking who the family is caring for, with name, calming topics, avoid topics, and a voice sample recorder",
      "width": 682,
      "height": 1400,
      "sha256": "0d597676ccaf881cc65e30311eca8bb0243d06450c340eef0044228d4df236b3"
    },
    {
      "id": "lantern-paint-zones",
      "kind": "image",
      "src": "media/lantern-gal/paint-zones.webp",
      "originalPath": "owner-upload/lantern-paint-zones.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/lantern-gal/paint-zones.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "Onboarding step 3, painting Danger and Warning zones onto a floor plan of the home",
      "width": 716,
      "height": 1400,
      "sha256": "92d06964c47771302539d159fa9679831ec519b13c51f53620fc3d175c7e5e64"
    },
    {
      "id": "lantern-rerun-map",
      "kind": "image",
      "src": "media/lantern-gal/rerun-map.webp",
      "originalPath": "owner-upload/lantern-rerun-map.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/lantern-gal/rerun-map.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "Laptop showing the robot's live 3D map of a hallway, camera feed, and velocity graphs while it walks",
      "width": 895,
      "height": 1400,
      "sha256": "fb29ded23ef1f46235733034ab30fc343e3a61b151552345265894875fd9fb1d"
    },
    {
      "id": "lantern-3d-scan",
      "kind": "image",
      "src": "media/lantern-gal/3d-scan.webp",
      "originalPath": "owner-upload/lantern-3d-scan.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/lantern-gal/3d-scan.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "Caregiver portal map in 3D scan mode, showing a 50,084-point scan of the home",
      "width": 912,
      "height": 1400,
      "sha256": "337089a798556fbe8758ac7e90c40183ca92f4c45eafb7c974d2d72650f63278"
    },
    {
      "id": "lantern-warning-zone",
      "kind": "image",
      "src": "media/lantern-gal/warning-zone.webp",
      "originalPath": "owner-upload/lantern-warning-zone.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/lantern-gal/warning-zone.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "Night Watch heads-up that Susan is in the warning zone, with her position and Lantern's on the home zone map",
      "width": 762,
      "height": 1400,
      "sha256": "b9569c455d9f01f13cefbbe0fce2ebea8731a1aea880fbad6c97eaac8beffa06"
    },
    {
      "id": "lantern-left-house-alert",
      "kind": "image",
      "src": "media/lantern-gal/left-house-alert.webp",
      "originalPath": "owner-upload/lantern-left-house-alert.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/lantern-gal/left-house-alert.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "Critical alert that Susan has left the house, with buttons to track live location, dismiss, or call help",
      "width": 812,
      "height": 1400,
      "sha256": "ea8615d62c1ed3c2840a851d44de630cbcc8466867eeda673c836e79b75dfb78"
    },
    {
      "id": "lantern-call-contacts",
      "kind": "image",
      "src": "media/lantern-gal/call-contacts.webp",
      "originalPath": "owner-upload/lantern-call-contacts.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/lantern-gal/call-contacts.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "Get help screen with a Call 911 button and the family's emergency contacts",
      "width": 950,
      "height": 1370,
      "sha256": "934174218cee4a6a55c2470fa6eb993163c89b4aac7becd8e6f18e72b60a013b"
    },
    {
      "id": "lantern-live-location",
      "kind": "image",
      "src": "media/lantern-gal/live-location.webp",
      "originalPath": "owner-upload/lantern-live-location.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/lantern-gal/live-location.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "Live location map tracing the route from home, with Lantern following a few metres behind",
      "width": 753,
      "height": 1400,
      "sha256": "37d274e4e5a9c84d294073cddff1e1e953f8c468da878ad80efd43ff89428d8e"
    },
    {
      "id": "lantern-street-follow",
      "kind": "image",
      "src": "media/lantern-gal/street-follow.webp",
      "originalPath": "owner-upload/lantern-street-follow.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/lantern-gal/street-follow.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "The Unitree Go2 following a teammate across a brick driveway toward the street",
      "width": 872,
      "height": 1400,
      "sha256": "b7da2dbb4e9b1fe396ccaab15e8a55b22f8b493b8dbbab8a7ed2403b5c0dc40e"
    },
    {
      "id": "lantern-sidewalk-meet",
      "kind": "image",
      "src": "media/lantern-gal/sidewalk-meet.webp",
      "originalPath": "owner-upload/lantern-sidewalk-meet.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/lantern-gal/sidewalk-meet.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "The robot dog with cardboard ears approaching a teammate on the sidewalk",
      "width": 890,
      "height": 1400,
      "sha256": "5cd2373cf0eac5f3a2cb4001bb40698b96d5380fe033d2bbdc31f78a0b8c883b"
    },
    {
      "id": "lantern-sidewalk-walk",
      "kind": "image",
      "src": "media/lantern-gal/sidewalk-walk.webp",
      "originalPath": "owner-upload/lantern-sidewalk-walk.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/lantern-gal/sidewalk-walk.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "The robot dog walking along the sidewalk beside a teammate",
      "width": 818,
      "height": 1400,
      "sha256": "0188cc6e31fb30fafee97220c72f0749e9d3eaf83073556f3a0395e957700954"
    },
    {
      "id": "lantern-driveway-follow",
      "kind": "image",
      "src": "media/lantern-gal/driveway-follow.webp",
      "originalPath": "owner-upload/lantern-driveway-follow.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/lantern-gal/driveway-follow.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "A teammate walking behind the robot dog on a driveway outside a house",
      "width": 872,
      "height": 1400,
      "sha256": "76ab45f18ae5d4c0528793b7cc2c121af240eac546f8b4c8353527b50bca0311"
    },
    {
      "id": "lantern-check-in",
      "kind": "image",
      "src": "media/lantern-gal/check-in.webp",
      "originalPath": "owner-upload/lantern-check-in.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/lantern-gal/check-in.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "Check-in screen where a family member types a message that Lantern reads aloud in a chosen voice",
      "width": 831,
      "height": 1400,
      "sha256": "6d973274722b5b0ff1e00a6b6ad9422a438dbabb93c5fe43aea55e59f7fa4b16"
    },
    {
      "id": "lantern-routine",
      "kind": "image",
      "src": "media/lantern-gal/routine.webp",
      "originalPath": "owner-upload/lantern-routine.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/lantern-gal/routine.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "Daily routine screen with morning meds checked off, a walk with Lantern up next, and bedtime",
      "width": 848,
      "height": 1400,
      "sha256": "dce749a008ba03f32992886047a471cd4048d16569dffbfcff958a9fac67d2c8"
    },
    {
      "id": "lantern-robot-greeting",
      "kind": "image",
      "src": "media/lantern-gal/robot-greeting.webp",
      "originalPath": "owner-upload/lantern-robot-greeting.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/lantern-gal/robot-greeting.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "A team member reaching down to pet the robot dog lying beside her chair",
      "width": 851,
      "height": 1400,
      "sha256": "f0920235605208d9b28fa5ddbf01e85445461aefb56b48abb01aa9aeda3cac42"
    },
    {
      "id": "lantern-kitchen-walk",
      "kind": "image",
      "src": "media/lantern-gal/kitchen-walk.webp",
      "originalPath": "owner-upload/lantern-kitchen-walk.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/lantern-gal/kitchen-walk.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "The robot dog with cardboard ears walking across a kitchen floor",
      "width": 1146,
      "height": 1324,
      "sha256": "64dbca675ffd4e14b6a8c490fbd4524038d8df775deb615f2c53fabb98f14507"
    },
    {
      "id": "lantern-card-photo",
      "kind": "image",
      "src": "media/lantern/header.png",
      "originalPath": "owner-upload/lantern.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/lantern/header.png"
      },
      "rights": "owner-local-rebuild",
      "alt": "Lantern quadruped robot standing inside a doorway as a person enters.",
      "caption": "Lantern robotic companion demonstration",
      "width": 532,
      "height": 702,
      "sha256": "7def7615d1b06993cdd7477be695b68ac19d3583730dbe24c96cbc60358a9cda"
    },
    {
      "id": "https://www.youtube.com/embed/UiwDwaL6978",
      "kind": "embed",
      "src": "https://www.youtube.com/embed/UiwDwaL6978",
      "originalPath": "https://www.youtube.com/embed/UiwDwaL6978",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js"
      },
      "rights": "review-required",
      "caption": "Lantern demo - HackMIT 2026",
      "title": "Lantern demo - HackMIT 2026",
      "watchURL": "https://www.youtube.com/watch?v=UiwDwaL6978"
    }
  ],
  "links": [
    {
      "id": "link-0",
      "label": "GitHub",
      "href": "https://github.com/alwxngn/Lantern-HackMIT2026",
      "kind": "github",
      "verification": "resolved"
    },
    {
      "id": "link-1",
      "label": "HackMIT",
      "href": "https://plume.hackmit.org/project/krpqx-lffop-wpuom-ttmme",
      "kind": "live",
      "verification": "resolved"
    },
    {
      "id": "link-2",
      "label": "Demo",
      "href": "https://www.youtube.com/watch?v=UiwDwaL6978",
      "kind": "demo",
      "verification": "resolved"
    }
  ],
  "source": {
    "repository": "allyytc/allyytc.github.io",
    "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
    "path": "projects.html",
    "anchor": "project-lantern"
  },
  "verification": {
    "status": "source-preserved",
    "notes": [
      "Original portfolio text retained verbatim; source claims are not independently revalidated."
    ]
  },
  "recognition": [
    "HackMIT 2026"
  ],
  "heroMediaId": "lantern-logo"
}
