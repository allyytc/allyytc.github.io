// Extracted from pinned source; regenerate with migrate_projects_phase6b.py.
import type { Project } from '../schema'
export const project: Project = {
  "id": "dementia",
  "title": "Dementia Risk Predictor",
  "category": "past-projects",
  "presentation": "software",
  "overview": "A machine learning web app that predicts dementia risk from clinical patient measurements, using a Random Forest model trained on the OASIS study and deployed with Streamlit.",
  "technologies": [
    "Python",
    "scikit-learn",
    "Pandas",
    "Streamlit",
    "Joblib"
  ],
  "sections": [
    {
      "id": "description",
      "title": "Description",
      "blocks": [
        {
          "kind": "paragraph",
          "content": [
            "Early detection makes a real difference in how dementia is treated. This app uses real patient data from the OASIS longitudinal study to train a Random Forest classifier that predicts whether a patient is at risk of dementia from their clinical measurements. On unseen patient data, it is 82.6% accurate."
          ]
        },
        {
          "kind": "paragraph",
          "content": [
            "You enter a patient's measurements with sliders and click Predict, and the app returns either Dementia Detected or No Dementia Detected. It's an educational project, not a substitute for a medical diagnosis."
          ]
        }
      ],
      "source": {
        "repository": "allyytc/dementia-detector",
        "ref": "26ed826cfdfe91a640efce5f1bace13b1c37b729",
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
                "text": "Data",
                "emphasis": "strong"
              },
              " - cleaned and preprocessed the OASIS patient data"
            ],
            [
              {
                "text": "Model",
                "emphasis": "strong"
              },
              " - trained and evaluated the classifier and analyzed which features mattered most"
            ],
            [
              {
                "text": "App",
                "emphasis": "strong"
              },
              " - built the Streamlit app and deployed it"
            ]
          ]
        }
      ],
      "source": {
        "repository": "allyytc/dementia-detector",
        "ref": "26ed826cfdfe91a640efce5f1bace13b1c37b729",
        "path": "contributors (sole contributor); original portfolio text"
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
              "Sliders for eight clinical measurements: age, MMSE score, years of education, socioeconomic status, estimated total brain volume (eTIV), normalized whole brain volume (nWBV), atlas scaling factor and sex"
            ],
            [
              "One-click prediction: Dementia Detected or No Dementia Detected"
            ],
            [
              "Random Forest classifier with 100 trees: 82.6% accuracy, 0.83 precision and 0.81 recall on unseen patient data"
            ],
            [
              "Trained on the OASIS Longitudinal MRI dataset"
            ]
          ]
        }
      ],
      "source": {
        "repository": "allyytc/dementia-detector",
        "ref": "26ed826cfdfe91a640efce5f1bace13b1c37b729",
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
                "text": "Python and Pandas",
                "emphasis": "strong"
              },
              " - data cleaning and preprocessing"
            ],
            [
              {
                "text": "scikit-learn",
                "emphasis": "strong"
              },
              " - Random Forest model"
            ],
            [
              {
                "text": "Joblib",
                "emphasis": "strong"
              },
              " - saving and loading the trained model"
            ],
            [
              {
                "text": "Streamlit",
                "emphasis": "strong"
              },
              " - web app and deployment"
            ]
          ]
        }
      ],
      "source": {
        "repository": "allyytc/dementia-detector",
        "ref": "26ed826cfdfe91a640efce5f1bace13b1c37b729",
        "path": "README.md"
      }
    }
  ],
  "media": [],
  "links": [
    {
      "id": "link-0",
      "label": "GitHub",
      "href": "https://github.com/allyytc/dementia-detector",
      "kind": "github",
      "verification": "resolved"
    },
    {
      "id": "link-live",
      "label": "Live App",
      "href": "https://allyytc-dementia-detector.streamlit.app/",
      "kind": "live",
      "verification": "resolved"
    }
  ],
  "source": {
    "repository": "allyytc/allyytc.github.io",
    "ref": "35ecfec2c43c535ea013e23720ffa6ad73108f10",
    "path": "projects.html",
    "anchor": "Dementia Risk Predictor"
  },
  "verification": {
    "status": "source-preserved",
    "notes": [
      "Original portfolio text retained verbatim; source claims are not independently revalidated."
    ]
  }
}
