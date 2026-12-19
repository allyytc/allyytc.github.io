// Extracted from pinned source; regenerate with migrate_projects_phase6b.py.
import type { Project } from '../schema'
export const project: Project = {
  "id": "er-overwatch",
  "title": "ER Overwatch",
  "category": "hackathons",
  "presentation": "software",
  "overview": "A computer vision wide-angle surveillance platform that helps understaffed ERs monitor waiting-room patients - detecting collapses via fall detection, tracking vitals, and building AI casefiles for the doctor while they wait.",
  "technologies": [
    "Next.js",
    "React",
    "TypeScript",
    "FastAPI",
    "Python",
    "MediaPipe",
    "OpenCV",
    "LiveKit",
    "Gemini API",
    "WebSockets",
    "Computer Vision"
  ],
  "sections": [
    {
      "id": "description",
      "title": "Description",
      "blocks": [
        {
          "kind": "paragraph",
          "content": [
            "Emergency-room patients can wait for hours while nurses track triage, vitals, and room safety by hand. ER Overwatch covers all of it with hardware a hospital already has. MediaPipe pose tracking on the nurses' camera feeds draws a box around each person and flags collapses. A room camera can also send short frame sequences to Gemini to catch slower slumps. Patients scan a QR code to join the queue on their own phone. With their consent, the phone records 8-second face clips, and the backend turns them into a heart-rate estimate using the CHROM rPPG method. While patients wait, a Gemini intake assistant builds a case file the doctor can download as a PDF. Every alert reaches the nurse dashboard over WebSockets in real time. We won 1st Place Overall at QuackHacks 2026, out of 71 projects."
          ]
        }
      ],
      "source": {
        "repository": "Jonjlim/Quack3-AJAE",
        "ref": "b89c1218fbbae787788fa00990e36417f1a444d6",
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
                "text": "Nurse command dashboard",
                "emphasis": "strong"
              },
              " - led the dashboard where staff check patients in, watch the live patient grid and vitals, and receive real-time alerts"
            ],
            [
              {
                "text": "Check-in UI",
                "emphasis": "strong"
              },
              " - the nurse check-in flow for a patient's name and chief complaint"
            ],
            [
              {
                "text": "MediaPipe fall detection",
                "emphasis": "strong"
              },
              " - in-browser pose tracking that draws bounding boxes on the nurse video feeds and flags falls and collapses"
            ],
            [
              {
                "text": "Gemini triage analysis",
                "emphasis": "strong"
              },
              " - integrated Gemini's advisory intake notes into triage, with the nurse always setting the acuity"
            ],
            [
              {
                "text": "Fall detection research",
                "emphasis": "strong"
              },
              " - explored an OpenCV-based approach before moving to Gemini video processing for collapse and loss-of-consciousness detection"
            ]
          ],
          "ordered": false
        },
        {
          "kind": "paragraph",
          "content": [
            "Getting fast, reliable results meant iterating on how we batch and send footage: overlapping clip windows to catch events at clip boundaries, and working around Gemini token limits as frame volume scaled up."
          ]
        }
      ],
      "source": {
        "repository": "Jonjlim/Quack3-AJAE",
        "ref": "b89c1218fbbae787788fa00990e36417f1a444d6",
        "path": "README.md"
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
                "text": "Nurse dashboard",
                "emphasis": "strong"
              },
              " - check-in, a live patient grid, biometrics, and alerts pushed over WebSockets, with the queue ordered by acuity, escalation, and wait time"
            ],
            [
              {
                "text": "In-browser fall detection",
                "emphasis": "strong"
              },
              " - MediaPipe Pose Landmarker tracks up to 4 people per camera feed (GPU with CPU fallback), and only a small JSON alert leaves the browser"
            ],
            [
              {
                "text": "Multi-frame AI fall analysis",
                "emphasis": "strong"
              },
              " - a room camera sends snapshots or short clips, and Gemini judges a 9-second window so slow slumps are caught as well as sudden falls"
            ],
            [
              {
                "text": "Contactless heart rate (rPPG)",
                "emphasis": "strong"
              },
              " - opt-in 8-second phone face clips run through the CHROM method, a Butterworth band-pass, and autocorrelation + FFT fusion, gated by motion and confidence"
            ],
            [
              {
                "text": "Patient queue PWA",
                "emphasis": "strong"
              },
              " - patients join by QR code and see their own position and an aggregate acuity load, never other patients' names or wait times, and can request help"
            ],
            [
              {
                "text": "AI case-file assistant",
                "emphasis": "strong"
              },
              " - waiting patients talk to a Gemini intake assistant by voice or text, and nurses generate a structured report or PDF for the doctor"
            ],
            [
              {
                "text": "Human in the loop",
                "emphasis": "strong"
              },
              " - Gemini drafts advisory notes and flags possible falls, but a nurse always sets the acuity"
            ],
            [
              {
                "text": "Three services, one platform",
                "emphasis": "strong"
              },
              " - a FastAPI triage engine with 24 REST and WebSocket routes, the React nurse dashboard, and the Next.js patient PWA"
            ],
            [
              {
                "text": "Runs without keys",
                "emphasis": "strong"
              },
              " - both frontends have a mock mode with seeded data, plus a demo fall-alert endpoint"
            ]
          ],
          "ordered": false
        }
      ],
      "source": {
        "repository": "Jonjlim/Quack3-AJAE",
        "ref": "b89c1218fbbae787788fa00990e36417f1a444d6",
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
                "text": "Nurse dashboard",
                "emphasis": "strong"
              },
              " - React 19, Vite 6, Tailwind CSS 4, the LiveKit React SDK, and MediaPipe Tasks in the browser"
            ],
            [
              {
                "text": "Patient app",
                "emphasis": "strong"
              },
              " - a Next.js 14 PWA with React 18, Tailwind CSS 4, the LiveKit React SDK, and optional Firebase Auth"
            ],
            [
              {
                "text": "Backend",
                "emphasis": "strong"
              },
              " - Python 3.11, FastAPI, Pydantic v2, WebSockets, Uvicorn, SQLite, and ReportLab for PDFs"
            ],
            [
              {
                "text": "Computer vision",
                "emphasis": "strong"
              },
              " - OpenCV, MediaPipe Face Mesh, NumPy, and SciPy (Butterworth filter and FFT)"
            ],
            [
              {
                "text": "AI and services",
                "emphasis": "strong"
              },
              " - Google Gemini, LiveKit Cloud (WebRTC video), and optional Firebase"
            ],
            [
              {
                "text": "Deploy",
                "emphasis": "strong"
              },
              " - a Dockerfile and Railway config for the backend, and Vercel for the nurse dashboard"
            ]
          ],
          "ordered": false
        }
      ],
      "source": {
        "repository": "Jonjlim/Quack3-AJAE",
        "ref": "b89c1218fbbae787788fa00990e36417f1a444d6",
        "path": "README.md"
      }
    },
    {
      "id": "privacy",
      "title": "Privacy Design",
      "blocks": [
        {
          "kind": "list",
          "items": [
            [
              "Patients see only an aggregate acuity load, never other patients' identities or wait times."
            ],
            [
              "rPPG clips are written to a temporary file, analyzed, and deleted."
            ],
            [
              "Gemini notes are advisory. A nurse always owns the acuity decision."
            ],
            [
              "The in-browser dashboard detection sends only a small JSON alert; room-camera analysis sends frames to Gemini, so a real deployment would need a reviewed data-handling agreement."
            ]
          ],
          "ordered": false
        }
      ],
      "source": {
        "repository": "Jonjlim/Quack3-AJAE",
        "ref": "b89c1218fbbae787788fa00990e36417f1a444d6",
        "path": "README.md"
      }
    },
    {
      "id": "er-overwatch-demo",
      "title": "Demo Video",
      "blocks": [
        {
          "kind": "media",
          "mediaId": "https://www.youtube.com/embed/7biBbQWCngY"
        }
      ],
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js",
        "anchor": "er-overwatch-demo"
      }
    },
    {
      "id": "er-overwatch-interface",
      "title": "Interface",
      "blocks": [
        {
          "kind": "gallery",
          "label": "er-overwatch-interface",
          "mediaIds": [
            "ero-gal/logo.webp",
            "ero-gal/image-02.webp",
            "ero-gal/nursedash.webp",
            "ero-gal/fall-alert.webp",
            "ero-gal/qr.webp",
            "ero-gal/fall-boxes.webp",
            "ero-gal/patient-detail.webp",
            "ero-gal/case-file.webp",
            "ero-gal/video-checkin.webp",
            "ero-gal/awards/IMG_2647.WEBP",
            "ero-gal/awards/IMG_2654.WEBP"
          ]
        }
      ],
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js",
        "anchor": "er-overwatch-interface"
      }
    }
  ],
  "media": [
    {
      "id": "ero-gal/logo.webp",
      "kind": "image",
      "src": "media/ero-gal/logo.webp",
      "originalPath": "owner-upload/image-01.webp",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/ero-gal/logo.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "ER Overwatch logo",
      "width": 1024,
      "height": 559,
      "sha256": "e682aab5c82130699023481588af4222c2274f51696c330ba3ad4aeeffb76df3"
    },
    {
      "id": "ero-gal/fall-boxes.webp",
      "kind": "image",
      "src": "media/ero-gal/fall-boxes.webp",
      "originalPath": "owner-upload/er-overwatch-fall-boxes.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/ero-gal/fall-boxes.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "ER Overwatch nurse dashboard with a live room feed, where pose tracking draws a green Safe box and an orange Falling box around two people",
      "width": 1600,
      "height": 781,
      "sha256": "c9aaa9afd8cb626872a3d5f91eaaabbb3b348ecc68ec97415d3a68085aaa37ce"
    },
    {
      "id": "ero-gal/patient-detail.webp",
      "kind": "image",
      "src": "media/ero-gal/patient-detail.webp",
      "originalPath": "owner-upload/er-overwatch-patient-detail.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/ero-gal/patient-detail.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "ER Overwatch patient detail view with the patient's live camera, heart rate from rPPG, a heart-rate trend chart and case file, escalate and mark stable actions",
      "width": 1600,
      "height": 814,
      "sha256": "5d65e94e1c543bb706ac85b3026246403595a768f0e812db24b8df9a6bf581c5"
    },
    {
      "id": "ero-gal/case-file.webp",
      "kind": "image",
      "src": "media/ero-gal/case-file.webp",
      "originalPath": "owner-upload/er-overwatch-case-file.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/ero-gal/case-file.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "ER Overwatch case file report generated from the patient intake chat, with chief complaint, symptom details and a PDF download",
      "width": 1600,
      "height": 838,
      "sha256": "1d19d1d64346447a355153995e1ace043a3310792c07510b5977157577b43282"
    },
    {
      "id": "ero-gal/video-checkin.webp",
      "kind": "image",
      "src": "media/ero-gal/video-checkin.webp",
      "originalPath": "owner-upload/er-overwatch-video-checkin.png",
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-provided-2026-12-19",
        "path": "public/media/ero-gal/video-checkin.webp"
      },
      "rights": "owner-local-rebuild",
      "alt": "ER Overwatch patient phone app offering an optional video check-in so nurses can see the patient and estimate heart rate",
      "width": 612,
      "height": 1104,
      "sha256": "368b1afff031542c0488ec52a76c9621269488b9d02f512db603f5d4dd56aa3d"
    },
    {
      "id": "https://www.youtube.com/embed/7biBbQWCngY",
      "kind": "embed",
      "src": "https://www.youtube.com/embed/7biBbQWCngY",
      "originalPath": "https://www.youtube.com/embed/7biBbQWCngY",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js"
      },
      "rights": "review-required",
      "caption": "ER Overwatch demo - QuackHacks 2026",
      "title": "ER Overwatch demo - QuackHacks 2026",
      "watchURL": "https://www.youtube.com/watch?v=7biBbQWCngY"
    },
    {
      "id": "ero-gal/image-02.webp",
      "kind": "image",
      "src": "media/ero-gal/image-02.webp",
      "originalPath": "ero-gal/image-02.webp",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js"
      },
      "rights": "owner-local-rebuild",
      "caption": "System workflow diagram",
      "alt": "System workflow diagram",
      "gitBlob": "9f652e2d0250a6724752f5005f94fa77af789d64",
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/ero-gal/image-02.webp",
      "sha256": "42aae1bdc2992899b37f542aa8f4c9cb0d0e3797b0676b7f53ec14271a4a935d"
    },
    {
      "id": "ero-gal/nursedash.webp",
      "kind": "image",
      "src": "media/ero-gal/nursedash.webp",
      "originalPath": "ero-gal/nursedash.webp",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js"
      },
      "rights": "owner-local-rebuild",
      "caption": "Nurse dashboard - live patient queue and alerts",
      "alt": "Nurse dashboard - live patient queue and alerts",
      "gitBlob": "d30d0e97dece4352523bae5cdb300146f6bc8395",
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/ero-gal/nursedash.webp",
      "sha256": "adf99cc27c07a87499f58e66a25c4805d1777ca809e2eb52e367f3067eef5973"
    },
    {
      "id": "ero-gal/fall-alert.webp",
      "kind": "image",
      "src": "media/ero-gal/fall-alert.webp",
      "originalPath": "ero-gal/fall-alert.webp",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js"
      },
      "rights": "owner-local-rebuild",
      "caption": "Fall detection alert - critical emergency modal",
      "alt": "Fall detection alert - critical emergency modal",
      "gitBlob": "3ba387c58e6e86ac3d85aa57d62386bb1a1b99a3",
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/ero-gal/fall-alert.webp",
      "sha256": "5a0943db027c2d33019586da7331b4c809590dd61bc7595e6fe9aa2e5e2281ef"
    },
    {
      "id": "ero-gal/patient.webp",
      "kind": "image",
      "src": "media/ero-gal/patient.webp",
      "originalPath": "ero-gal/patient.webp",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js"
      },
      "rights": "owner-local-rebuild",
      "caption": "Patient wait portal - queue position and ER status",
      "alt": "Patient wait portal - queue position and ER status",
      "gitBlob": "25a3b7a194eef3c8a79a7c1a9c647ea84a8acfb2",
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/ero-gal/patient.webp",
      "sha256": "5fae3993fcaed23cd0f3a1d5a2ecb9c6c2edb06f5404751e5e30b907a8f54f4a"
    },
    {
      "id": "ero-gal/qr.webp",
      "kind": "image",
      "src": "media/ero-gal/qr.webp",
      "originalPath": "ero-gal/qr.webp",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js"
      },
      "rights": "owner-local-rebuild",
      "caption": "Patient check-in flow",
      "alt": "Patient check-in flow",
      "gitBlob": "ecdb9ce67918c35fba56e4471005b3c73f694fc5",
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/ero-gal/qr.webp",
      "sha256": "50b891aa56c0bb0f81e88478adf112f27ad912d6f8b5b129c99d0f5bee202619"
    },
    {
      "id": "ero-gal/awards/IMG_2647.WEBP",
      "kind": "image",
      "src": "media/ero-gal/awards/IMG_2647.WEBP",
      "originalPath": "ero-gal/awards/IMG_2647.WEBP",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js"
      },
      "rights": "owner-local-rebuild",
      "caption": "Team on stage at QuackHacks 3",
      "alt": "Team on stage at QuackHacks 3",
      "gitBlob": "352a1358a68caec0a84ccc4182db9f1bc290f341",
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/ero-gal/awards/IMG_2647.WEBP",
      "sha256": "555a970a3fc3dbbd6d47aa5e10806f43661d0d0eafc19188683590ac977d25bf"
    },
    {
      "id": "ero-gal/awards/IMG_2654.WEBP",
      "kind": "image",
      "src": "media/ero-gal/awards/IMG_2654.WEBP",
      "originalPath": "ero-gal/awards/IMG_2654.WEBP",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js"
      },
      "rights": "owner-local-rebuild",
      "caption": "QuackHacks 3 - judging",
      "alt": "QuackHacks 3 - judging",
      "gitBlob": "54ce954c29ddbf6bda71efdfc1fa8b93a171c21b",
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/ero-gal/awards/IMG_2654.WEBP",
      "sha256": "d301ba6eb2d2b01098d0d27c4f1ef571ad230edaf1734571bf7dc2dd00535661"
    }
  ],
  "links": [
    {
      "id": "link-0",
      "label": "Live Site",
      "href": "https://eroverwatch.tech",
      "kind": "live",
      "verification": "resolved"
    },
    {
      "id": "link-1",
      "label": "GitHub",
      "href": "https://github.com/Jonjlim/Quack3-AJAE",
      "kind": "github",
      "verification": "resolved"
    },
    {
      "id": "link-2",
      "label": "QuackHacks 3",
      "href": "https://2026.quackhacks.org/projects/winners/er-overwatch",
      "kind": "live",
      "verification": "resolved"
    },
    {
      "id": "link-3",
      "label": "Demo",
      "href": "https://www.youtube.com/watch?v=7biBbQWCngY",
      "kind": "demo",
      "verification": "not-checked"
    }
  ],
  "source": {
    "repository": "allyytc/allyytc.github.io",
    "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
    "path": "projects.html",
    "anchor": "ER Overwatch"
  },
  "verification": {
    "status": "source-preserved",
    "notes": [
      "Original portfolio text retained verbatim; source claims are not independently revalidated."
    ]
  },
  "awards": [
    "🏆 1st Place Overall, QuackHacks 2026"
  ],
  "heroMediaId": "ero-gal/logo.webp"
}
