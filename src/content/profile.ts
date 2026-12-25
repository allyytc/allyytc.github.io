import type { Profile, MediaAsset } from './schema'
import { resume } from './resume'
export const profile: Profile & { media: readonly MediaAsset[] } = {
  "name": "Ally Chen",
  "subtitle": "Developer · Designer · Product",
  "preferredRole": "Software Developer Intern @ Impact Studio",
  "about": [
    {
      "id": "about-original",
      "title": "About me",
      // Owner-supplied About Me text (2026-12-19), used verbatim. Earlier wording is kept in the private archive.
      "blocks": [
        {
          "kind": "paragraph",
          "content": [
            "Hi, I'm Ally! I'm a Computer Science student at Oregon State University with a minor in Business Information Systems, currently working as a Software Developer Intern at OSU Impact Studio."
          ]
        },
        {
          "kind": "paragraph",
          "content": [
            "I'm interested in the entire process of bringing an idea to life, from understanding what people need to designing, building, and refining the experience. I find myself constantly noticing little details in everyday products and thinking about how I would improve them."
          ]
        },
        {
          "kind": "paragraph",
          "content": [
            "My curiosity has led me to explore everything from game development, animation, and 3D modeling to artificial intelligence, web development, and graphic design. I enjoy experimenting across different mediums and learning new tools to bring my ideas to life."
          ]
        },
        {
          "kind": "paragraph",
          "content": [
            "Outside the classroom, you'll often find me competing at hackathons, leading student organizations, or traveling to meet new people and gain different perspectives."
          ]
        },
        {
          "kind": "paragraph",
          "content": [
            "I'm particularly interested in human-computer interaction, product development, and emerging technologies. I'm currently seeking internship opportunities in product management, product design, UI/UX design, front-end development, and software engineering."
          ]
        }
      ],
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "index.html",
        "anchor": "about-original"
      }
    }
  ],
  "education": [
    {
      "degree": "B.S. Computer Science",
      "institution": "Oregon State University",
      "minor": "Business Information Systems",
      "graduation": "June 2028",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "index.html",
        "anchor": "about"
      }
    }
  ],
  "experience": [
    {
      "id": "impact-studio",
      "title": "Software Developer Intern",
      "organization": "Impact Studio · Oregon State University",
      "dates": "May 2026 - Present",
      "sections": [
        {
          "id": "role-responsibilities",
          "blocks": [
            {
              "kind": "list",
              "items": [
                [
                  "Developed and redesigned 11 pages of a production Drupal website using HTML, CSS, and JavaScript, improving responsiveness, accessibility, and navigation."
                ],
                [
                  "Engineered reusable front-end components, custom animations, and interactive features to maintain consistency across the website."
                ],
                [
                  "Implemented responsive layouts and WCAG accessibility standards, conducting cross-browser and mobile compatibility testing."
                ],
                [
                  "Configured, deployed, and maintained university initiative websites and subdomains, troubleshooting routing, rendering, and content management issues."
                ],
                [
                  "Leveraged AI-assisted development tools, including Claude Code and Codex, to accelerate implementation, evaluate technical approaches, and debug code."
                ],
                [
                  "Collaborated with a cross-functional team to translate technical and stakeholder requirements into functional, maintainable web solutions."
                ]
              ]
            }
          ],
          "source": {
            "repository": "allyytc/allyytc.github.io",
            "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
            "path": "index.html",
            "anchor": "role-responsibilities"
          }
        }
      ],
      "links": [
        {
          "id": "11",
          "label": "Visit Impact Studio website",
          "href": "https://impactstudio.oregonstate.edu/"
        }
      ],
      "projectIds": [
        "impact-studio"
      ],
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "index.html",
        "anchor": "experience"
      },
      "verification": {
        "status": "source-preserved"
      }
    },
    {
      "id": "roblox-game-developer",
      "group": "work",
      "title": "Roblox Game Developer",
      "organization": "Family Computer · Independent",
      "dates": "December 2026 - Present",
      "sections": [
        {
          "id": "roblox-game-developer-responsibilities",
          "blocks": [
            {
              "kind": "list",
              "ordered": false,
              "items": [
                [
                  "Designed and published Family Computer, a multiplayer Roblox game with wave combat, base building, pet collecting and lock picking."
                ],
                [
                  "Directed AI-assisted development in Roblox Studio with Claude, turning feature ideas into Luau systems, 3D models and UI, then playtesting and refining them."
                ],
                [
                  "Planned the progression and in-game economy, including rank pacing, ways to earn, and pet and egg pricing."
                ],
                [
                  "Run the game's marketing, including a short-video series and its Instagram account."
                ]
              ]
            }
          ],
          "source": {
            "repository": "allyytc/portfolio",
            "ref": "owner-requested-2026-12-24",
            "path": "https://www.roblox.com/games/119694707833769/Family-Computer"
          }
        }
      ],
      "links": [
        {
          "id": "family-computer-play",
          "label": "Play Family Computer on Roblox",
          "href": "https://www.roblox.com/games/119694707833769/Family-Computer"
        }
      ],
      "projectIds": [
        "family-computer"
      ],
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-requested-2026-12-24",
        "path": "https://www.roblox.com/games/119694707833769/Family-Computer"
      },
      "verification": {
        "status": "source-preserved",
        "notes": [
          "Role added at the owner's request on 2026-12-24."
        ]
      }
    },
    {
      "id": "lead-esc",
      "group": "leadership",
      "title": "VP of Marketing",
      "organization": "Engineering Student Council · Oregon State University",
      "dates": "2024 - Present",
      "sections": [
        {
          "id": "lead-esc-points",
          "blocks": [
            {
              "kind": "list",
              "items": [
                [
                  "Represent 10,000+ engineering students in discussions with faculty and university leadership regarding academic policies, student resources, and campus initiatives."
                ],
                [
                  "Oversee communications across 50+ student organizations and collaborate with executive leadership to allocate $200K+ in funding."
                ],
                [
                  "Lead and mentor the Freshman Board, delegating responsibilities and coordinating outreach initiatives."
                ],
                [
                  "Direct branding, marketing campaigns, and merchandise production for large-scale College of Engineering events."
                ]
              ]
            }
          ],
          "source": {
            "repository": "allyytc/portfolio",
            "ref": "community-2026-12-19",
            "path": "src/content/community.ts",
            "anchor": "esc-story"
          }
        }
      ],
      "links": [],
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "community-2026-12-19",
        "path": "src/content/community.ts",
        "anchor": "esc-story"
      },
      "verification": {
        "status": "source-preserved",
        "notes": [
          "Bullets supplied by the owner on 2026-12-19, used verbatim. Earlier wording is kept in the private archive."
        ]
      }
    },
    {
      "id": "lead-startup",
      "group": "leadership",
      "title": "Co-Founder",
      "organization": "Startup Hub · Oregon State University",
      "dates": "June 2025 - Present",
      "sections": [
        {
          "id": "lead-startup-points",
          "blocks": [
            {
              "kind": "list",
              "items": [
                [
                  "Co-founded a student entrepreneurship organization, establishing its organizational structure, brand identity, and strategic direction."
                ],
                [
                  "Helped coordinate a merger with the Entrepreneurship Club to consolidate resources and expand entrepreneurial opportunities at OSU."
                ],
                [
                  "Led event operations, budget allocation, branding, and merchandise production for Innovation Jam 2026 in partnership with inventOR."
                ],
                [
                  "Develop programming and campus partnerships that connect aspiring founders with investors, mentors, and industry professionals."
                ]
              ]
            }
          ],
          "source": {
            "repository": "allyytc/portfolio",
            "ref": "community-2026-12-19",
            "path": "src/content/community.ts",
            "anchor": "startup-story"
          }
        }
      ],
      "links": [],
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "community-2026-12-19",
        "path": "src/content/community.ts",
        "anchor": "startup-story"
      },
      "verification": {
        "status": "source-preserved",
        "notes": [
          "Bullets supplied by the owner on 2026-12-19, used verbatim. Earlier wording is kept in the private archive."
        ]
      }
    },
    {
      "id": "design-for-america",
      "group": "work",
      "title": "Project Manager & Software Developer",
      "organization": "Design for America",
      "dates": "January 2026 - Present",
      "sections": [
        {
          "id": "design-for-america-responsibilities",
          "blocks": [
            {
              "kind": "list",
              "items": [
                [
                  "Led an 11-person interdisciplinary team through requirements gathering, user research, prototyping, design iterations, and front-end development."
                ],
                [
                  "Defined and prioritized 50+ stakeholder requirements for a nonprofit website serving a community of 300+ daily users."
                ],
                [
                  "Developed distinct user journeys for corporate partners, donors, and individuals experiencing homelessness, balancing organizational goals with accessibility."
                ],
                [
                  "Coordinate the implementation of a responsive, mobile-first React website, translating finalized designs into functional front-end components."
                ]
              ]
            }
          ],
          "source": {
            "repository": "allyytc/portfolio",
            "ref": "owner-supplied-2026-11-19",
            "path": "public/files/allychen-resume2028.pdf",
            "anchor": "page-1-experience-leadership"
          }
        }
      ],
      "links": [],
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-supplied-2026-11-19",
        "path": "public/files/allychen-resume2028.pdf",
        "anchor": "page-1-experience-leadership"
      },
      "verification": {
        "status": "source-preserved",
        "notes": [
          "Owner-supplied current resume, page 1, Experience & Leadership."
        ]
      }
    },
    {
      "id": "beaverhacks",
      "group": "leadership",
      "title": "Marketing Lead",
      "organization": "BeaverHacks · Oregon State University",
      "dates": "May 2025 - Present",
      "sections": [
        {
          "id": "beaverhacks-responsibilities",
          "blocks": [
            {
              "kind": "list",
              "items": [
                [
                  "Developed digital marketing campaigns, promotional content, and visual branding that collectively generated 350K+ views."
                ],
                [
                  "Conduct sponsor research and outreach, contributing to fundraising and resource planning for a nearly $50K event."
                ],
                [
                  "Designed and coordinated merchandise production, managing the process from initial illustrations to manufacturer delivery."
                ],
                [
                  "Collaborated with multidisciplinary organizing teams and managed volunteer operations for a 24-hour hackathon attended by 481 participants."
                ]
              ]
            }
          ],
          "source": {
            "repository": "allyytc/portfolio",
            "ref": "owner-supplied-2026-11-19",
            "path": "public/files/allychen-resume2028.pdf",
            "anchor": "page-1-experience-leadership"
          }
        }
      ],
      "links": [],
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "owner-supplied-2026-11-19",
        "path": "public/files/allychen-resume2028.pdf",
        "anchor": "page-1-experience-leadership"
      },
      "verification": {
        "status": "source-preserved",
        "notes": [
          "Owner-supplied current resume, page 1, Experience & Leadership."
        ]
      }
    },
    {
      "id": "lead-ai-club",
      "group": "leadership",
      "title": "Marketing Lead & Former Project Officer",
      "organization": "Artificial Intelligence Club · Oregon State University",
      "dates": "June 2025 - Present",
      "sections": [
        {
          "id": "lead-ai-club-points",
          "blocks": [
            {
              "kind": "list",
              "items": [
                [
                  "Lead marketing strategy, creative direction, and student outreach to expand engagement across academic disciplines."
                ],
                [
                  "Helped reestablish the AI Club in 2025, attracting 100+ students to its inaugural meeting."
                ],
                [
                  "Facilitated a 10-week technical workshop series and developed educational materials covering NumPy and machine learning fundamentals."
                ],
                [
                  "Mentored student teams developing computer vision applications, AI agents, and machine learning models through hands-on projects."
                ]
              ]
            }
          ],
          "source": {
            "repository": "allyytc/portfolio",
            "ref": "community-2026-12-19",
            "path": "src/content/community.ts",
            "anchor": "ai-club-story"
          }
        }
      ],
      "links": [],
      "source": {
        "repository": "allyytc/portfolio",
        "ref": "community-2026-12-19",
        "path": "src/content/community.ts",
        "anchor": "ai-club-story"
      },
      "verification": {
        "status": "source-preserved",
        "notes": [
          "Bullets supplied by the owner on 2026-12-19, used verbatim. Earlier wording is kept in the private archive."
        ]
      }
    }
  ],
  // Owner-supplied skill categories (2026-12-19), replacing the earlier list; earlier wording is kept in the private archive.
  "skills": [
    { "id": "skills-0", "title": "Programming Languages", "items": ["Python", "JavaScript", "TypeScript", "C++", "Java", "SQL", "HTML/CSS", "Dart"] },
    { "id": "skills-1", "title": "Frameworks & Development", "items": ["React", "Next.js", "Node.js", "Express.js", "Tailwind CSS", "Flutter", "React Native", "Drupal", "REST APIs"] },
    { "id": "skills-2", "title": "AI & Data Science", "items": ["Machine Learning", "Computer Vision", "OpenCV", "MediaPipe", "PyTorch", "scikit-learn", "Pandas", "NumPy", "Matplotlib"] },
    { "id": "skills-3", "title": "Product & UX Design", "items": ["UX Research", "UI Design", "Wireframing", "Prototyping", "User Flows", "Information Architecture", "Accessibility", "Product Strategy"] },
    { "id": "skills-4", "title": "Creative & Interactive Design", "items": ["Graphic Design", "Illustration", "2D Animation", "3D Modeling", "Game Development", "Brand Identity", "Figma", "Blender", "Procreate", "Canva", "Godot"] },
    { "id": "skills-5", "title": "Developer Tools", "items": ["Git", "GitHub", "VS Code", "Jupyter", "Claude Code", "Codex", "MySQL", "MariaDB", "phpMyAdmin", "Chrome Extensions API"] },
    { "id": "skills-6", "title": "Leadership & Management", "items": ["Project Management", "Team Leadership", "Stakeholder Communication", "Cross-Functional Collaboration", "Marketing", "Public Speaking", "Event Management"] }
  ],
  "links": [
    {
      "id": "1",
      "label": "Resume",
      "href": resume.url!
    },
    {
      "id": "2",
      "label": "allyten08@gmail.com",
      "href": "mailto:allyten08@gmail.com"
    },
    {
      "id": "3",
      "label": "linkedin.com/in/allyychen",
      "href": "https://linkedin.com/in/allyychen/"
    },
    {
      "id": "4",
      "label": "github.com/allyytc",
      "href": "https://github.com/allyytc"
    },
    {
      "id": "5",
      "label": "(503) 866-0073",
      "href": "tel:5038660073"
    }
  ],
  "media": [
    {
      "id": "about-photo.jpg",
      "kind": "image",
      "src": "media/about-photo.jpg",
      "originalPath": "about-photo.jpg",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "index.html"
      },
      "rights": "owner-local-rebuild",
      "gitBlob": "1637a95d8fc310357ecaf1baafe0c8d6d9d57127",
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/about-photo.jpg",
      "caption": "Ally Chen",
      "alt": "Ally Chen",
      "sha256": "0f3e47988b82907ebba06732e794fd5e2d00288ed2bc48be3cd41fe722bf7db0"
    },
    {
      "id": "headshot.jpg",
      "kind": "image",
      "src": "media/headshot.jpg",
      "originalPath": "headshot.jpg",
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "index.html"
      },
      "rights": "owner-local-rebuild",
      "gitBlob": "cb2630c438b5fea2c1792a43f6db70bdcf3c54cd",
      "sourceURL": "https://raw.githubusercontent.com/allyytc/allyytc.github.io/35ecfec2c43c535ea013e23720ffa6ad73108f10/headshot.jpg",
      "caption": "Ally Chen",
      "alt": "Ally Chen — original homepage portrait",
      "sha256": "fb106d0ee439d5e63695439682035f4f7e00f0185d70695f9aa633cbc965cb42"
    }
  ],
  "source": {
    "repository": "allyytc/allyytc.github.io",
    "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
    "path": "index.html"
  },
  "verification": {
    "status": "source-preserved",
    "notes": [
      "Experience title and website link updated by the owner on 2026-11-19. Original title and link remain in pinned historical reference snapshots; biography wording is unchanged.",
      "Two leadership roles added from the owner-supplied current resume on 2026-11-19; historical snapshots unchanged."
    ]
  }
}
