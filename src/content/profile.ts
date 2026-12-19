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
      // Owner-requested rewrite (2026-12-19): same facts as the original about section, clearer wording; the approved role label replaces "Web Developer Intern". Original wording is kept in the private archive.
      "blocks": [
        {
          "kind": "paragraph",
          "content": [
            "I'm a Computer Science student at Oregon State University with a minor in Business Information Systems, graduating in June 2028. I'm drawn to the places where ",
            { "text": "business, design, and creative work", "emphasis": "strong" },
            " meet, and I'm looking for ",
            { "text": "internship and new-grad roles", "emphasis": "strong" },
            " in ",
            { "text": "software engineering", "emphasis": "strong" },
            ", ",
            { "text": "UX/UI", "emphasis": "strong" },
            " and ",
            { "text": "product", "emphasis": "strong" },
            " where I can ship real products, keep growing as a builder and learn from the teams around me."
          ]
        },
        {
          "kind": "paragraph",
          "content": [
            "Right now I'm a ",
            { "text": "Software Developer Intern at OSU Impact Studio", "emphasis": "strong" },
            ", shipping website updates with Drupal and Figma. Outside of work I've built ",
            { "text": "award-winning hackathon projects", "emphasis": "strong" },
            " in computer vision and real-time web apps."
          ]
        },
        {
          "kind": "paragraph",
          "content": [
            "I work end to end, from user research and wireframes to React, Python and API integration, and I'm as comfortable in Figma as I am in a codebase. I co-founded ",
            { "text": "Startup Hub at OSU", "emphasis": "strong" },
            " and lead a ",
            { "text": "Design for America", "emphasis": "strong" },
            " team building a nonprofit website for 300+ daily users."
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
                  "Led the full redesign of the Impact Studio website, now live, reworking navigation, homepage hierarchy and content layout so visitors grasp the initiative at a glance."
                ],
                [
                  "Maintain the main site and its subdomains in Drupal, HTML and CSS."
                ],
                [
                  "Configure and launch new subdomains for faculty initiatives, from setup to go-live."
                ],
                [
                  "Turn site traffic data into performance reports that guide UX and content decisions."
                ],
                [
                  "Conduct research and write reports for other Impact Studio initiatives."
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
      "id": "lead-esc",
      "group": "leadership",
      "title": "Vice President of Outreach",
      "organization": "Engineering Student Council · Oregon State University",
      "dates": "June 2025 - Present",
      "sections": [
        {
          "id": "lead-esc-points",
          "blocks": [
            {
              "kind": "list",
              "items": [
                [
                  "Represent 10,000+ engineering students in faculty discussions and university decisions."
                ],
                [
                  "Manage communications across 50+ student organizations and help allocate $200K+ in organization funding."
                ],
                [
                  "Lead the Freshman Board and ESC's creative direction, designing campaigns, merchandise and event materials for Engineers' Week, Donuts with the Dean and Cookies & Clubs."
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
          "Restated from the owner's Community story for this club (owner request, 2026-12-19: list all club positions under Leadership)."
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
                  "Co-founded Startup Hub to make entrepreneurship more accessible at OSU, establishing its visual identity, structure and campus partnerships."
                ],
                [
                  "Merged with the Entrepreneurship Club to build one community for aspiring founders."
                ],
                [
                  "Organized Innovation Jam 2026, venture capital speaker events and storytelling workshops; now planning Innovation Jam 2027."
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
          "Restated from the owner's Community story for this club (owner request, 2026-12-19: list all club positions under Leadership)."
        ]
      }
    },
    {
      "id": "design-for-america",
      "group": "leadership",
      "title": "Project Manager & Frontend Developer",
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
                  "Lead an 11-person interdisciplinary team through user research, wireframes, prototyping and implementation."
                ],
                [
                  "Translate 50+ stakeholder needs into accessible, user-centered digital experiences."
                ],
                [
                  "Design for two audiences at once: trust and accessibility for the people using the services, and credibility for donors."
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
                  "Built promotional campaigns, visual branding and merchandise that helped drive 350K+ views."
                ],
                [
                  "Handled sponsor outreach and budget-conscious planning to work around funding constraints for a nearly $50K event."
                ],
                [
                  "Coordinated multidisciplinary teams to deliver a 481-participant hackathon."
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
                  "Grow the club's community as Marketing Lead, making AI more approachable for students across disciplines and experience levels."
                ],
                [
                  "As Project Officer after the club's 2025 revival drew 100+ students to its first meeting, led hands-on workshops and wrote NumPy tutorials."
                ],
                [
                  "Guided member projects ranging from image classification to poker agents and Kaggle competitions."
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
          "Restated from the owner's Community story for this club (owner request, 2026-12-19: list all club positions under Leadership)."
        ]
      }
    }
  ],
  "skills": [
    {
      "id": "skills-0",
      "title": "Languages",
      "items": [
        "Python",
        "JavaScript",
        "TypeScript",
        "C++",
        "SQL",
        "MySQL",
        "MariaDB",
        "HTML/CSS",
        "Dart"
      ],
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "index.html",
        "anchor": "skills"
      }
    },
    {
      "id": "skills-1",
      "title": "Frameworks & Libraries",
      "items": [
        "React",
        "Next.js",
        "Node.js",
        "Express",
        "TailwindCSS",
        "Flutter",
        "React Native",
        "PyTorch",
        "scikit-learn",
        "Pandas",
        "NumPy",
        "OpenCV"
      ],
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "index.html",
        "anchor": "skills"
      }
    },
    {
      "id": "skills-2",
      "title": "Tools & Platforms",
      "items": [
        "Git",
        "Drupal",
        "WordPress",
        "phpMyAdmin",
        "Godot",
        "Jupyter",
        "Chrome Extensions API"
      ],
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "index.html",
        "anchor": "skills"
      }
    },
    {
      "id": "skills-3",
      "title": "Design",
      "items": [
        "UI/UX Design",
        "Graphic Design",
        "UX Research",
        "Figma",
        "Canva"
      ],
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "index.html",
        "anchor": "skills"
      }
    },
    {
      "id": "skills-4",
      "title": "Leadership & Soft Skills",
      "items": [
        "Project Management",
        "Team Management",
        "Public Speaking",
        "Marketing",
        "Leadership"
      ],
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "index.html",
        "anchor": "skills"
      }
    },
    {
      "id": "skills-5",
      "title": "Other",
      "items": [
        "REST APIs",
        "Data Structures & Algorithms"
      ],
      "source": {
        "repository": "allyytc/allyytc.github.io",
        "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
        "path": "index.html",
        "anchor": "skills"
      }
    }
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
