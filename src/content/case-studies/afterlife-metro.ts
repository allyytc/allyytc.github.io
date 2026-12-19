// Extracted from pinned source; regenerate with migrate_projects_phase6b.py.
import type { Project } from '../schema'
export const project: Project = {
  "id": "afterlife-metro",
  "title": "Afterlife Metro",
  "category": "past-projects",
  "presentation": "software",
  "overview": "A local two-player pixel game about a commuter and a ghost who have to cross the same abandoned station together. Built in Godot and played in the browser.",
  "technologies": [
    "Godot",
    "GDScript",
    "JavaScript",
    "HTML/CSS",
    "Node.js",
    "Express"
  ],
  "sections": [
    {
      "id": "description",
      "title": "Description",
      "blocks": [
        {
          "kind": "paragraph",
          "content": [
            "Afterlife Metro is a two-player browser game. Two people share one keyboard: the human moves with WASD and the ghost with the arrow keys. The screen is split, with each camera following one character through the same station, and each side sees something the other can't. The ghost sees hidden tiles and boxes, while the human's path is covered in darkness."
          ]
        },
        {
          "kind": "paragraph",
          "content": [
            "The game opens on a short story about Hugh, who died in the station, and Violet, the ghost who stayed. Then the two players work together through a puzzle of pushable boxes, pressure plates that open a portal, and a key and locked door only the human can use. A timer runs the whole way, and teams can save their time to a leaderboard."
          ]
        },
        {
          "kind": "paragraph",
          "content": [
            "We built it for Oregon State's CS 290 (Web Development) in Fall 2025, and it was picked for the course Hall of Fame."
          ]
        }
      ],
      "source": {
        "repository": "osu-cs290-f25/project-afterlife-metro",
        "ref": "d0ce06b22d9b4f0a0cd56a7e665f602e65664649",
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
                "text": "Website",
                "emphasis": "strong"
              },
              " - built and styled the site around the game (home, instructions, game and leaderboard pages), including the fonts, background and a CSS cleanup across every page"
            ],
            [
              {
                "text": "Leaderboard",
                "emphasis": "strong"
              },
              " - built the leaderboard database and the API routes for saving and loading team times"
            ],
            [
              {
                "text": "Pause menu",
                "emphasis": "strong"
              },
              " - added the in-game pause menu"
            ],
            [
              {
                "text": "Godot integration",
                "emphasis": "strong"
              },
              " - embedded the Godot web build into the site"
            ],
            [
              {
                "text": "Animation",
                "emphasis": "strong"
              },
              " - animated player 1"
            ]
          ]
        }
      ],
      "source": {
        "repository": "osu-cs290-f25/project-afterlife-metro",
        "ref": "d0ce06b22d9b4f0a0cd56a7e665f602e65664649",
        "path": "commits?author=allyytc"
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
              "Split-screen local co-op in one station, with separate layers for the human's view and the ghost's view"
            ],
            [
              "Opening story scenes for Hugh and Violet before the playable station"
            ],
            [
              "Three pushable boxes, three pressure plates, and a portal the plates open and close"
            ],
            [
              "A key and a locked door that only the human can use"
            ],
            [
              "Walk and idle animations for both characters"
            ],
            [
              "An in-page timer, a pause menu, and a way back to the home screen"
            ],
            [
              "A thank-you screen that saves a team name and time to a leaderboard, sorted fastest first"
            ]
          ]
        }
      ],
      "source": {
        "repository": "osu-cs290-f25/project-afterlife-metro",
        "ref": "d0ce06b22d9b4f0a0cd56a7e665f602e65664649",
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
                "text": "Godot 4.5 and GDScript",
                "emphasis": "strong"
              },
              " - the game, exported to HTML5"
            ],
            [
              {
                "text": "HTML, CSS and JavaScript",
                "emphasis": "strong"
              },
              " - the website around the game"
            ],
            [
              {
                "text": "Node.js and Express",
                "emphasis": "strong"
              },
              " - static files and the score API"
            ],
            [
              {
                "text": "Pixel art",
                "emphasis": "strong"
              },
              " - tiles and character sprites, with the Dogica font"
            ]
          ]
        }
      ],
      "source": {
        "repository": "osu-cs290-f25/project-afterlife-metro",
        "ref": "d0ce06b22d9b4f0a0cd56a7e665f602e65664649",
        "path": "README.md"
      }
    },
    {
      "id": "supporting-information",
      "blocks": [
        {
          "kind": "paragraph",
          "content": [
            "Game art by Nour Alzahraa Alqattan."
          ]
        }
      ],
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.html",
        "anchor": "Afterlife Metro"
      }
    },
    {
      "id": "afterlife-metro-screenshots",
      "title": "Screenshots",
      "blocks": [
        {
          "kind": "gallery",
          "label": "afterlife-metro-screenshots",
          "mediaIds": [
            "afterlife-metro/split-screen.webp",
            "afterlife-metro/puzzle-room.webp",
            "afterlife-metro/home.webp",
            "afterlife-metro/intro-memory.webp",
            "afterlife-metro/story-dialogue.webp",
            "afterlife-metro/instructions.webp",
            "afterlife-metro/instructions-scrolled.webp",
            "afterlife-metro/leaderboard.webp",
            "afterlife-metro/pause-menu.webp"
          ]
        }
      ],
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js",
        "anchor": "afterlife-metro"
      }
    }
  ],
  "media": [
    {
      "id": "afterlife-metro/split-screen.webp",
      "kind": "image",
      "src": "media/afterlife-metro/split-screen.webp",
      "originalPath": "afterlife-metro/split-screen.webp",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js"
      },
      "rights": "owner-local-rebuild",
      "caption": "Split-screen in the Afterlife Metro browser game (Godot 4.5 web build). The Human’s view is on the left and the Ghost’s view is on the right. The Ghost sees puzzle objects the Human can’t. Game art by Nour Alzahraa Alqattan.",
      "alt": "Split-screen in the Afterlife Metro browser game (Godot 4.5 web build). The Human’s view is on the left and the Ghost’s view is on the right. The Ghost sees puzzle objects the Human can’t. Game art by Nour Alzahraa Alqattan.",
      "gitBlob": "ad80a81b80eea4a7fbfedd8c05f6dfe5de89febb",
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/afterlife-metro/split-screen.webp",
      "sha256": "c8765387d7006311e0274801bca56e301ca5ebd46713c1039878a845a952d9a7",
      "credits": [
        "Game art by Nour Alzahraa Alqattan."
      ]
    },
    {
      "id": "afterlife-metro/puzzle-room.webp",
      "kind": "image",
      "src": "media/afterlife-metro/puzzle-room.webp",
      "originalPath": "afterlife-metro/puzzle-room.webp",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js"
      },
      "rights": "owner-local-rebuild",
      "caption": "Exploring a puzzle room in Afterlife Metro, a Godot 4.5 browser game. Game art by Nour Alzahraa Alqattan.",
      "alt": "Exploring a puzzle room in Afterlife Metro, a Godot 4.5 browser game. Game art by Nour Alzahraa Alqattan.",
      "gitBlob": "a7f69202dff632c1ff12fa2f57e14be65b5778d9",
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/afterlife-metro/puzzle-room.webp",
      "sha256": "d2f4ee400e256d341492adb18174de0aba52137444b012166fb6e19baf7e5322",
      "credits": [
        "Game art by Nour Alzahraa Alqattan."
      ]
    },
    {
      "id": "afterlife-metro/home.webp",
      "kind": "image",
      "src": "media/afterlife-metro/home.webp",
      "originalPath": "afterlife-metro/home.webp",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js"
      },
      "rights": "owner-local-rebuild",
      "caption": "Afterlife Metro home screen in the Godot 4.5 web build. Game art by Nour Alzahraa Alqattan.",
      "alt": "Afterlife Metro home screen in the Godot 4.5 web build. Game art by Nour Alzahraa Alqattan.",
      "gitBlob": "0d1091f2ae43961be03deb4c1297f3d307511cc3",
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/afterlife-metro/home.webp",
      "sha256": "464064f5a8a6b59dd212a1b256adc21152fc8219d47fac86bb6b1ee70d53ef75",
      "credits": [
        "Game art by Nour Alzahraa Alqattan."
      ]
    },
    {
      "id": "afterlife-metro/intro-memory.webp",
      "kind": "image",
      "src": "media/afterlife-metro/intro-memory.webp",
      "originalPath": "afterlife-metro/intro-memory.webp",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js"
      },
      "rights": "owner-local-rebuild",
      "caption": "Intro in the Afterlife Metro browser game (Godot 4.5 web build). A timer and Pause control sit above a memory-fragment passage about Hugh slipping or being pushed, then waking on an empty bench. The pixel-art scene shows a bench and a ghost figure. Game art by Nour Alzahraa Alqattan.",
      "alt": "Intro in the Afterlife Metro browser game (Godot 4.5 web build). A timer and Pause control sit above a memory-fragment passage about Hugh slipping or being pushed, then waking on an empty bench. The pixel-art scene shows a bench and a ghost figure. Game art by Nour Alzahraa Alqattan.",
      "gitBlob": "192e58f390b17474508b6b090b01b298d8b34186",
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/afterlife-metro/intro-memory.webp",
      "sha256": "d5d740ba66d74798f7e11f309a7249fc2e053224af9529e82cfb113c09d7ea86",
      "credits": [
        "Game art by Nour Alzahraa Alqattan."
      ]
    },
    {
      "id": "afterlife-metro/story-dialogue.webp",
      "kind": "image",
      "src": "media/afterlife-metro/story-dialogue.webp",
      "originalPath": "afterlife-metro/story-dialogue.webp",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js"
      },
      "rights": "owner-local-rebuild",
      "caption": "Story dialogue in the Afterlife Metro browser game (Godot 4.5 web build). A timer and Pause control sit above text of Violet speaking to Hugh in a dark tunnel. Game art by Nour Alzahraa Alqattan.",
      "alt": "Story dialogue in the Afterlife Metro browser game (Godot 4.5 web build). A timer and Pause control sit above text of Violet speaking to Hugh in a dark tunnel. Game art by Nour Alzahraa Alqattan.",
      "gitBlob": "35ecb2ec289c6cc55093fe849c1e4618baad1074",
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/afterlife-metro/story-dialogue.webp",
      "sha256": "3b187834874e6656247250c746bb36ec8f39ac292483e0445650cf3649187331",
      "credits": [
        "Game art by Nour Alzahraa Alqattan."
      ]
    },
    {
      "id": "afterlife-metro/instructions.webp",
      "kind": "image",
      "src": "media/afterlife-metro/instructions.webp",
      "originalPath": "afterlife-metro/instructions.webp",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js"
      },
      "rights": "owner-local-rebuild",
      "caption": "Afterlife Metro instructions page, at the overview. It describes a 2D pixel-art co-op adventure where you play as a human or a ghost. Ghost moves with the arrow keys, and Player moves with WASD. Game art by Nour Alzahraa Alqattan.",
      "alt": "Afterlife Metro instructions page, at the overview. It describes a 2D pixel-art co-op adventure where you play as a human or a ghost. Ghost moves with the arrow keys, and Player moves with WASD. Game art by Nour Alzahraa Alqattan.",
      "gitBlob": "e051bd09fe96ba17efb7a40c505abe75d285f296",
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/afterlife-metro/instructions.webp",
      "sha256": "09cb5b788bffee7b27c5767c4b81b916d6a20227e1fa5903e8f5045f19317ee9",
      "credits": [
        "Game art by Nour Alzahraa Alqattan."
      ]
    },
    {
      "id": "afterlife-metro/instructions-scrolled.webp",
      "kind": "image",
      "src": "media/afterlife-metro/instructions-scrolled.webp",
      "originalPath": "afterlife-metro/instructions-scrolled.webp",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js"
      },
      "rights": "owner-local-rebuild",
      "caption": "Afterlife Metro instructions page, scrolled to the gameplay tips and Starting the Game. The tips mention the timer and the leaderboard, and the page says to click Start Game on the homepage. A Back to Home button is at the bottom. Game art by Nour Alzahraa Alqattan.",
      "alt": "Afterlife Metro instructions page, scrolled to the gameplay tips and Starting the Game. The tips mention the timer and the leaderboard, and the page says to click Start Game on the homepage. A Back to Home button is at the bottom. Game art by Nour Alzahraa Alqattan.",
      "gitBlob": "7cedbb33d9c64adc3721598236d66ec5b9434b2e",
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/afterlife-metro/instructions-scrolled.webp",
      "sha256": "895f9480becb18c8fe8e73d5f9dfe9ec02ed05b1c107bd0812087d311440984f",
      "credits": [
        "Game art by Nour Alzahraa Alqattan."
      ]
    },
    {
      "id": "afterlife-metro/leaderboard.webp",
      "kind": "image",
      "src": "media/afterlife-metro/leaderboard.webp",
      "originalPath": "afterlife-metro/leaderboard.webp",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js"
      },
      "rights": "owner-local-rebuild",
      "caption": "Afterlife Metro leaderboard from the Express server. The listed names are test entries: testing, hello world, and losing.",
      "alt": "Afterlife Metro leaderboard from the Express server. The listed names are test entries: testing, hello world, and losing.",
      "gitBlob": "4edaf7b2b9e3bd27d8f256aeeed86122b841b3a5",
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/afterlife-metro/leaderboard.webp",
      "sha256": "48bd9a8c451a8362405cc35fd06958e48dd9aa46a3d5e2528733b910af2ae692"
    },
    {
      "id": "afterlife-metro/pause-menu.webp",
      "kind": "image",
      "src": "media/afterlife-metro/pause-menu.webp",
      "originalPath": "afterlife-metro/pause-menu.webp",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "projects.js"
      },
      "rights": "owner-local-rebuild",
      "caption": "Pause menu in the Afterlife Metro browser game (Godot 4.5 web build), over a pixel-art scene. The menu is titled Paused and has Resume and Quit buttons. Game art by Nour Alzahraa Alqattan.",
      "alt": "Pause menu in the Afterlife Metro browser game (Godot 4.5 web build), over a pixel-art scene. The menu is titled Paused and has Resume and Quit buttons. Game art by Nour Alzahraa Alqattan.",
      "gitBlob": "1403c176c4e4dbe88f5fa20941b11035fd047522",
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/afterlife-metro/pause-menu.webp",
      "sha256": "d48157fb822262b738fd6232ab8162b219a180b3872d50de9cfdb1fa20da5b21",
      "credits": [
        "Game art by Nour Alzahraa Alqattan."
      ]
    }
  ],
  "links": [
    {
      "id": "link-0",
      "label": "GitHub",
      "href": "https://github.com/osu-cs290-f25/project-afterlife-metro",
      "kind": "github",
      "verification": "resolved"
    },
    {
      "id": "link-1",
      "label": "View Project",
      "href": "https://bit.ly/afterlife-metro",
      "kind": "live",
      "verification": "resolved"
    },
    {
      "id": "link-hof",
      "label": "CS 290 Hall of Fame",
      "href": "https://web.engr.oregonstate.edu/~hessro/teaching/hof/cs290#f25",
      "kind": "source",
      "verification": "resolved"
    }
  ],
  "source": {
    "repository": "allyytc/allyytc.github.io",
    "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
    "path": "projects.html",
    "anchor": "Afterlife Metro"
  },
  "verification": {
    "status": "source-preserved",
    "notes": [
      "Original portfolio text retained verbatim; source claims are not independently revalidated."
    ]
  },
  "awards": [
    "Hall of Fame - CS 290"
  ],
  "heroMediaId": "afterlife-metro/split-screen.webp"
}
