// Extracted from pinned source; regenerate with migrate_projects_phase6b.py.
import type { Project } from '../schema'
export const project: Project = {
  "id": "sallys-pos",
  "title": "Sally's Coffee Shop POS System",
  "category": "past-projects",
  "presentation": "software",
  "overview": "A full-stack point-of-sale web app for a small coffee shop, with a five-table MySQL database, stored procedures, a REST API and a loyalty points program.",
  "technologies": [
    "Node.js",
    "Express",
    "MySQL",
    "JavaScript",
    "HTML/CSS",
    "REST API"
  ],
  "sections": [
    {
      "id": "description",
      "title": "Description",
      "blocks": [
        {
          "kind": "paragraph",
          "content": [
            "A point-of-sale web app for a small coffee shop. Baristas can manage customers, place and queue orders, track inventory, and run a loyalty program where customers earn and redeem points on drinks."
          ]
        },
        {
          "kind": "paragraph",
          "content": [
            "We built it as a team of two for Oregon State University's databases course, January to March 2026."
          ]
        }
      ],
      "source": {
        "repository": "allyytc/Sallys-POS",
        "ref": "4e77922386b303c6a5823c7d26692a5dd3add123",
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
                "text": "Database design",
                "emphasis": "strong"
              },
              " - designed the five-table schema (Customers, Orders, Products, OrderHasProducts and Inventory), with cascading deletes where a parent row owns its children"
            ],
            [
              {
                "text": "Stored procedures",
                "emphasis": "strong"
              },
              " - wrote every stored procedure, including placing, completing and canceling orders and the loyalty-points logic"
            ],
            [
              {
                "text": "Order API",
                "emphasis": "strong"
              },
              " - wrote the order endpoints that call those procedures, and co-built the customer, product and inventory endpoints"
            ],
            [
              {
                "text": "Front end",
                "emphasis": "strong"
              },
              " - built the first version of the Items, History and Inventory pages"
            ]
          ]
        }
      ],
      "source": {
        "repository": "allyytc/Sallys-POS",
        "ref": "4e77922386b303c6a5823c7d26692a5dd3add123",
        "path": "README.md",
        "anchor": "team"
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
              "Customer records with phone numbers and loyalty point balances"
            ],
            [
              "Order placement with a live queue, where each order is either queued or completed"
            ],
            [
              "Loyalty points: +1 per drink, awarded only when an order is completed, so a canceled order never earns points, and points can be redeemed on new orders"
            ],
            [
              "Canceling an order puts every item back into inventory"
            ],
            [
              "Inventory tracking with stock counts and storage locations, which can't drop below zero"
            ],
            [
              "15 REST endpoints for customers, products, orders and inventory, plus a one-click reset to sample data"
            ]
          ]
        }
      ],
      "source": {
        "repository": "allyytc/Sallys-POS",
        "ref": "4e77922386b303c6a5823c7d26692a5dd3add123",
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
                "text": "Node.js and Express",
                "emphasis": "strong"
              },
              " - server and REST API"
            ],
            [
              {
                "text": "MySQL (mysql2)",
                "emphasis": "strong"
              },
              " - five-table database and stored procedures"
            ],
            [
              {
                "text": "JavaScript, HTML/CSS",
                "emphasis": "strong"
              },
              " - front end"
            ]
          ]
        }
      ],
      "source": {
        "repository": "allyytc/Sallys-POS",
        "ref": "4e77922386b303c6a5823c7d26692a5dd3add123",
        "path": "README.md"
      }
    }
  ],
  "media": [],
  "links": [
    {
      "id": "link-0",
      "label": "GitHub",
      "href": "https://github.com/allyytc/Sallys-POS",
      "kind": "github",
      "verification": "resolved"
    }
  ],
  "source": {
    "repository": "allyytc/allyytc.github.io",
    "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
    "path": "projects.html",
    "anchor": "Sally's Coffee Shop POS System"
  },
  "verification": {
    "status": "source-preserved",
    "notes": [
      "Original portfolio text retained verbatim; source claims are not independently revalidated."
    ]
  }
}
