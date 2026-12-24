# AccessAble AI
### AI-Powered Website Accessibility Auditing and Assisted Repair

[![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Backend](https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Accessibility](https://img.shields.io/badge/Audit-axe--core-6A5ACD)](https://github.com/dequelabs/axe-core)
[![AI](https://img.shields.io/badge/AI-Google%20Gemini-4285F4?logo=google&logoColor=white)](https://ai.google.dev/)
[![Browser automation](https://img.shields.io/badge/Automation-Playwright-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev/)

**AccessAble AI** is a web-based accessibility auditing tool that helps developers identify common website accessibility problems, understand why they occur, and work through potential fixes. It combines automated browser-based testing with AI-assisted explanations and a human-reviewed repair workflow.

> **Live application:** https://access-able-ai-nu.vercel.app/  
> **Backend API:** https://accessable-ai-backend.onrender.com  
> **Interactive API documentation:** https://accessable-ai-backend.onrender.com/docs  
> **Source code:** https://github.com/Balaprasannakumartelapolu/AccessAble-AI

---

## 1. The Problem

Many websites contain accessibility barriers that make them difficult or impossible for some people to use. Examples include:

- Images without meaningful alternative text.
- Form fields without accessible labels.
- Buttons or links without accessible names.
- Pages without a declared document language.
- Pages without a descriptive document title.

Developers may not know these issues exist, how they affect users, or how to address them. Manual accessibility reviews also take time and require familiarity with accessibility standards and testing tools.

## 2. Our Solution

AccessAble AI provides a guided workflow for accessibility checking and assisted remediation:

1. **Scan:** Enter a publicly accessible website URL or upload a supported website project ZIP.
2. **Detect:** Use a real browser and axe-core rules to identify supported accessibility violations.
3. **Understand:** Send selected findings to Google Gemini for explanations, likely root causes, relevant WCAG guidance, and recommended actions.
4. **Plan:** Organise findings into a prioritised repair workflow.
5. **Review:** Let the developer inspect and approve proposed changes.
6. **Repair and validate:** For supported uploaded-project repairs, apply changes to a separate project copy and run validation to check whether the targeted findings have decreased.
7. **Export:** Download available repaired project files or generated results from the application.

The tool is designed to assist developers. It does not silently change a live third-party website.

## 3. Key Features

### Live website accessibility scan
- Accepts a public HTTP or HTTPS website URL.
- Uses Playwright to open the page in a browser.
- Runs axe-core accessibility checks against the rendered page.
- Presents detected violations and scan summary information.

### AI-powered explanation
- Uses Google Gemini to analyse selected accessibility findings.
- Explains the likely cause of an issue.
- Provides recommended remediation steps and relevant WCAG references where identifiable.
- Helps developers understand findings instead of only displaying rule names.

### Agent-style workflow
The Agent Command Centre coordinates the available tools and stages into a guided workflow:

| Workflow role | Responsibility |
|---|---|
| Discovery | Opens the target page and gathers browser evidence. |
| Audit | Runs accessibility checks and organises findings. |
| Reasoning | Uses Gemini to explain selected priority findings. |
| Repair Planner | Prepares proposed actions for developer review. |
| Validation | Rechecks supported project repairs. |

**Implementation note:** These are coordinated workflow roles built around the application's scanner, AI analysis, repair, and validation operations. They should not be interpreted as five independently deployed autonomous AI services.

### Uploaded project checking and assisted repair
- Accepts ZIP uploads containing supported web project files.
- Analyses supported HTML pages for accessibility issues.
- Supports a limited set of safe, rule-specific repairs.
- Applies approved changes to a separate copy rather than overwriting the uploaded original.
- Uses a follow-up validation check to compare targeted findings before and after repair.

### Human approval
- Proposed repairs are intended to be reviewed by the developer.
- The workflow keeps the developer involved before project changes are applied.
- External websites are scanned, not modified.

## 4. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React | User interface and interactive application. |
| Frontend tooling | Vite | Development server and production build tooling. |
| UI styling | CSS | Responsive layouts and visual presentation. |
| Backend | Python, FastAPI | API endpoints and application workflow. |
| Browser automation | Playwright | Loads live websites in a real browser for scanning. |
| Accessibility engine | axe-core | Detects accessibility rule violations. |
| AI analysis | Google Gemini API | Explains findings and recommends remediation. |
| Data validation | Pydantic | Validates API request data. |
| Frontend/backend communication | HTTP REST API | Connects the React application to FastAPI. |
| Frontend hosting | Vercel | Hosts the deployed frontend. |
| Backend hosting | Render | Hosts the FastAPI service. |
| Version control | Git and GitHub | Source-code management and deployment integration. |

## 5. System Architecture

```text
                 DEVELOPER
                     |
                     v
          React + Vite Frontend
                 (Vercel)
                     |
              REST API requests
                     |
                     v
             FastAPI Backend
                 (Render)
                     |
          +----------+-----------+
          |                      |
          v                      v
   Playwright Browser       ZIP Project Input
          |                      |
          v                      v
       Live Page          Supported HTML files
          |                      |
          +----------+-----------+
                     |
                     v
              axe-core Audit
                     |
                     v
          Accessibility Findings
                     |
                     v
              Google Gemini
          Root-cause explanation
          and repair recommendations
                     |
                     v
              Repair Planner
                     |
              Human Approval
                     |
                     v
          Separate Project Copy
                     |
                     v
             Validation Scan
                     |
                     v
          Results / Project Export
```

## 6. What Makes the Project Different?

The project's novelty is in bringing several steps of the accessibility workflow together instead of stopping at violation detection:

1. **Detection plus explanation:** Automated findings are paired with AI-generated explanations to help developers understand the underlying issue.
2. **Guided remediation:** The system turns selected findings into practical repair recommendations and a reviewable workflow.
3. **Human-in-the-loop repair:** A developer remains responsible for approving proposed changes.
4. **Repair validation:** Supported project changes are checked again so the developer can see whether the targeted findings have reduced.
5. **Two input paths:** Developers can inspect a live public website or provide a supported project ZIP for assisted repair.

The contribution is the integration and workflow design; the project does not claim to invent axe-core, Playwright, Gemini, or the WCAG standards.

## 7. Project Outcomes and Achievements

The implemented application brings together:

- A deployed React frontend and FastAPI backend.
- Browser-based scanning of public websites using Playwright.
- Automated accessibility checks using axe-core.
- Gemini-based explanations and remediation recommendations.
- An agent-style command centre coordinating discovery, audit, reasoning, planning, and validation stages.
- ZIP-based project input for supported static web files.
- Human-reviewed, rule-specific repair operations on a separate project copy.
- A validation step for checking the effect of supported repairs.
- A hosted API with interactive documentation.

**Outcome:** AccessAble AI provides a working end-to-end prototype for identifying common accessibility issues and guiding developers through understanding, reviewing, and validating supported fixes.

No universal accessibility-compliance score or guaranteed WCAG conformance is claimed.

## 8. Supported Repair Scope and Limitations

The current repair workflow includes selected rule-specific cases such as:

- `image-alt`
- `label`
- `button-name`
- `link-name`
- `html-has-lang`
- `document-title`

The exact repair depends on the uploaded project's HTML structure and the available evidence.

Important limitations:

- Automated axe-core checks cover only the rules and page states they can test; they do not prove that a website is fully accessible.
- Some accessibility requirements need manual review, keyboard testing, assistive-technology testing, or expert evaluation.
- ZIP project analysis focuses on supported HTML content; it is not a complete build-and-test system for every framework or application.
- Repairs are limited to supported patterns and must be reviewed.
- The application does not directly modify external live websites.
- Uploaded files and in-memory project state on the hosted service may not persist indefinitely. Download needed results promptly.

## 9. Running the Project Locally

### Prerequisites

- Python 3.11 or a compatible supported Python version.
- Node.js and npm.
- Git.
- A Google Gemini API key.

### Clone the repository

```bash
git clone https://github.com/Balaprasannakumartelapolu/AccessAble-AI.git
cd AccessAble-AI
```

### Backend setup

Open a terminal:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment.

**Windows PowerShell:**
```powershell
.venv\Scripts\Activate.ps1
```

**macOS / Linux:**
```bash
source .venv/bin/activate
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

Create a `backend/.env` file:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Do not commit or publish this file.

Install the Playwright browser required by the backend:

```bash
python -m playwright install chromium
```

Start the backend from the `backend` directory using the project's launcher:

```bash
python run.py
```

The API should be available at:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm install axe-core
npm run dev
```

Open the local Vite URL printed in the terminal (usually `http://localhost:5173`).

If the frontend is configured to use a deployed backend by default, configure its API base URL for local development according to the frontend source code.

## 10. Environment Variables and Security

- Keep `GEMINI_API_KEY` in the backend environment, not in frontend code.
- Do not commit `.env` files, API keys, passwords, or other secrets.
- Configure production environment variables in the hosting provider's dashboard.
- The scanner validates public website URLs and is intended to reject private or local network destinations.
- Only scan websites you are authorised to test.
- Review uploaded project contents and proposed changes before using them.

## 11. Future Enhancements

Potential next steps include:

- Broader WCAG 2.2 coverage and more repair patterns.
- Keyboard-only and focus-order testing.
- More detailed screen-reader and assistive-technology testing support.
- Visual accessibility checks for contrast and layout issues.
- Multi-page website crawling and scan history.
- Framework-aware repair support for React, Angular, and Vue projects.
- Persistent user projects, reports, and audit history.
- More extensive regression testing and accessibility reporting.

## 12. Team

Add the project contributors' names and roles here.

| Contributor | Role / Contribution |
|---|---|
| Add team member name | Add contribution |
| Add team member name | Add contribution |
| Add team member name | Add contribution |

## 13. Acknowledgements

- [axe-core](https://github.com/dequelabs/axe-core) for automated accessibility testing.
- [Playwright](https://playwright.dev/) for browser automation.
- [Google Gemini](https://ai.google.dev/) for AI-assisted analysis.
- [React](https://react.dev/), [Vite](https://vite.dev/), and [FastAPI](https://fastapi.tiangolo.com/) for application development.

---

**AccessAble AI — Making the web easier to access, one improvement at a time.**
