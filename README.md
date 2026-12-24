# AccessAble AI ♿

### AI-Powered Autonomous Website Accessibility Detection and Repair Agent

AccessAble AI is an AI-powered web accessibility tool designed to identify accessibility issues in websites, explain their root causes, and suggest automated repairs.

The platform scans websites and uploaded HTML projects, detects accessibility problems, provides AI-assisted repair recommendations, and validates repaired files.

## 🚀 Key Features

- **Website Accessibility Scanning:** Scan public websites using Playwright and axe-core.
- **HTML Project Scanning:** Upload HTML project ZIP files to identify accessibility issues.
- **AI-Powered Analysis:** Uses Google Gemini to analyze accessibility problems and explain their possible causes.
- **Automated Repair Suggestions:** Generates suggested fixes for detected accessibility issues.
- **Human Approval:** Allows users to review repair suggestions before applying them.
- **Repair Validation:** Rescans repaired files to check whether identified issues have been resolved.
- **Downloadable Reports:** Download repaired project files and accessibility results.

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Python, FastAPI |
| Website Scanning | Playwright |
| Accessibility Testing | axe-core |
| AI Analysis | Google Gemini |
| API Communication | REST API |

## 🏗️ System Architecture

1. User enters a website URL or uploads an HTML project ZIP.
2. The frontend sends the input to the backend.
3. The backend scans the website or uploaded HTML files.
4. Accessibility issues are identified.
5. Google Gemini assists in analyzing the root causes and generating repair suggestions.
6. The user reviews and approves the proposed repairs.
7. The backend applies the approved changes.
8. The repaired project is validated through another scan.
9. The user can download the repaired files and view the results.

## 📂 Project Structure

```text
AccessAbleAI/
│
├── backend/
│   ├── main.py
│   ├── run.py
│   └── .env
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Python 3.11+
- Node.js and npm
- Git
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/Balaprasannakumartelapolu/AccessAble-AI.git
```

```bash
cd AccessAble-AI
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install the backend dependencies required by the project:

```bash
pip install fastapi uvicorn playwright python-multipart python-dotenv google-genai pydantic
```

Install the Playwright Chromium browser:

```bash
playwright install chromium
```

Create a `.env` file inside the backend directory and add your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend:

```bash
python run.py
```

Backend API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Frontend Setup

Open a separate terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Open the application:

```text
http://localhost:5173
```

## 🔍 Accessibility Issues Addressed

The platform can help identify issues such as:

- Images missing alternative text.
- Form inputs without accessible labels.
- Buttons without accessible names.
- Links without meaningful text.
- Missing document language attributes.
- Other accessibility violations detected by axe-core.

## 🎯 Project Objectives

- Improve website accessibility through automated detection.
- Reduce manual effort in identifying accessibility issues.
- Use AI to explain problems and suggest possible solutions.
- Provide a human-reviewed repair workflow.
- Validate changes through automated rescanning.

## ⚠️ Limitations

- Automated scanning cannot detect every accessibility issue.
- Static project scanning focuses on supported HTML checks.
- AI-generated repair suggestions should be reviewed before application.
- A successful scan does not guarantee complete WCAG compliance.
- Some issues require manual testing with assistive technologies.

## 🔮 Future Enhancements

- Support for additional project file types.
- More comprehensive WCAG accessibility testing.
- Improved automated repair capabilities.
- Browser extension integration.
- Detailed accessibility analytics and historical reports.

## 👨‍💻 Project

**AccessAble AI – Autonomous Website Accessibility Detection and Repair Agent**

An AI-powered approach to making the web more accessible for everyone.

---

**Built with React, FastAPI, Playwright, axe-core, and Google Gemini.**
