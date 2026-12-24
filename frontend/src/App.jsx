
import { useState } from "react";
import {
  Accessibility, ScanSearch, FileText, Workflow,
  Sun, Moon, ArrowRight, Globe, Upload, Search,
  ShieldCheck, BrainCircuit, Code2, CheckCircle2,
  AlertTriangle, Clock, Menu, X, Sparkles,
  Eye, Keyboard, Contrast, Image, ChevronRight
} from "lucide-react";
import "./App.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || API_BASE_URL + "";

function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [dark, setDark] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [url, setUrl] = useState("");
  const [scanning, setScanning] = useState(false);
  const [notice, setNotice] = useState("");
  const [scanResult, setScanResult] = useState(null);
  const [scanHistory, setScanHistory] = useState([]);
  const [projectHistory, setProjectHistory] = useState([]);

  // PROJECT ZIP UPLOAD STATES
  const [projectFile, setProjectFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [projectResult, setProjectResult] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [projectScanning, setProjectScanning] = useState(false);
  const [projectScanResult, setProjectScanResult] = useState(null);
  const [originalProjectSummary, setOriginalProjectSummary] = useState(null);
  const [projectRepairMessage, setProjectRepairMessage] = useState("");
  const [downloadingRepairedProject, setDownloadingRepairedProject] = useState(false);
  const [repairedCopyReady, setRepairedCopyReady] = useState(false);

  // AI analysis states
  const [analyzingIssue, setAnalyzingIssue] = useState(null);
  const [aiAnalyses, setAiAnalyses] = useState({});
  const [analysisErrors, setAnalysisErrors] = useState({});
  const [repairStatuses, setRepairStatuses] = useState({});
  const [repairMessages, setRepairMessages] = useState({});
  const [verificationResult, setVerificationResult] = useState(null);

  const navigation = [
    { id: "home", label: "Home", icon: Workflow },
    { id: "scan", label: "Scan Website", icon: ScanSearch },
    { id: "agents", label: "AI Agents", icon: BrainCircuit },
    { id: "reports", label: "Reports", icon: FileText },
  ];

  // WEBSITE SCANNING
  async function startScan(e) {
    e.preventDefault();

    if (!url.trim()) {
      setNotice("Please enter a website URL.");
      return;
    }

    setScanning(true);
    setNotice("");
    setScanResult(null);
    setAiAnalyses({});
    setAnalysisErrors({});
    setRepairStatuses({});
    setRepairMessages({});
    setVerificationResult(null);

    try {
      const response = await fetch(API_BASE_URL + "/api/scan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ url: url.trim() })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Website scan failed.");
      }

      if (data.status === "blocked") {
        setScanResult(data);
        setNotice("");
        return;
      }

      setScanResult(data);

      setScanHistory(prev => [
        ...prev,
        {
          url: data.url,
          summary: data.summary
        }
      ]);

      setNotice("Website scan completed successfully.");

    } catch (error) {
      setNotice(
        error.message || "Unable to connect to the scanning server."
      );
    } finally {
      setScanning(false);
    }
  }

  // UPLOAD A WEBSITE PROJECT ZIP
  async function uploadProject(e) {
    e.preventDefault();

    if (!projectFile) {
      setUploadError("Please select a ZIP file.");
      return;
    }

    setUploading(true);
    setUploadError("");
    setProjectResult(null);

    try {
      const formData = new FormData();
      formData.append("file", projectFile);

      const response = await fetch(API_BASE_URL + "/api/project/upload", {
        method: "POST",
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Project upload failed.");
      }

      setProjectResult(data);
      setRepairedCopyReady(false);
      setProjectScanResult(null);
      setOriginalProjectSummary(null);
      setProjectRepairMessage("");
      setUploadError("");
    } catch (error) {
      setUploadError(error.message || "Unable to upload project.");
    } finally {
      setUploading(false);
    }
  }

  // SCAN THE SOURCE FILES IN THE UPLOADED PROJECT
  async function scanUploadedProject() {
    if (!projectResult?.project_id) return;

    setProjectScanning(true);
    setProjectScanResult(null);
    setOriginalProjectSummary(null);
    setRepairedCopyReady(false);
    setProjectRepairMessage("");

    try {
      const response = await fetch(API_BASE_URL + "/api/project/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project_id: projectResult.project_id })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Project inspection failed.");
      setProjectScanResult(data);
      setOriginalProjectSummary(data.summary);
    } catch (error) {
      setProjectRepairMessage(error.message || "Unable to inspect the uploaded project.");
    } finally {
      setProjectScanning(false);
    }
  }

  // DOWNLOAD THE REPAIRED COPY, OR THE ORIGINAL UPLOAD IF NO REPAIR EXISTS YET.
  // Direct browser navigation lets FastAPI's Content-Disposition header trigger
  // a native file download (more reliable than creating a temporary blob URL).
  function downloadRepairedProject() {
    if (!projectResult?.project_id || downloadingRepairedProject) return;

    setDownloadingRepairedProject(true);
    setProjectRepairMessage(repairedCopyReady
      ? "Preparing your repaired project ZIP..."
      : "Preparing your uploaded project ZIP. Apply a repair first to download a repaired copy.");

    const downloadUrl = `${API_BASE_URL}/api/project/download/${encodeURIComponent(projectResult.project_id)}`;
    window.location.assign(downloadUrl);

    window.setTimeout(() => setDownloadingRepairedProject(false), 2500);
  }

  // APPLY AN EXACT, HUMAN-APPROVED AI PROPOSED ELEMENT REPLACEMENT
  async function applyProjectRepair(issue) {
    const analysis = aiAnalyses[issue.id];
    const node = issue.nodes?.[0];

    if (repairStatuses[issue.id] !== "approved") {
      setProjectRepairMessage("Approve this proposed repair before applying it.");
      return;
    }
    if (!analysis?.after_code || !node?.filePath || !node?.html) {
      setProjectRepairMessage("The repair is missing an exact source element or file path.");
      return;
    }

    let replacement = analysis.after_code.trim();
    replacement = replacement.replace(/^```(?:html|jsx|tsx|xml)?\s*/i, "").replace(/\s*```$/, "");

    try {
      const response = await fetch(API_BASE_URL + "/api/project/repair", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_id: projectResult.project_id,
          issue_id: issue.id,
          file_path: node.filePath,
          find_text: node.html,
          replace_text: replacement,
          approved: true
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Repair could not be applied.");
      if (!data.changed) throw new Error("The backend did not confirm a real source-code change.");

      setProjectRepairMessage(data.message);
      const validationResponse = await fetch(API_BASE_URL + "/api/project/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project_id: projectResult.project_id })
      });
      const validationData = await validationResponse.json();
      if (!validationResponse.ok) {
        throw new Error(validationData.detail || "Repair applied, but validation failed.");
      }
      setProjectScanResult(validationData);
      setOriginalProjectSummary(prev => prev || projectScanResult?.summary || null);
      setRepairedCopyReady(true);
      const repairRecord = {
        id: `${Date.now()}-${issue.id}`,
        date: new Date().toISOString(),
        projectId: projectResult.project_id,
        file: data.file_path,
        issueId: issue.id,
        beforeIssueCount: data.before_issue_count,
        afterIssueCount: data.after_issue_count,
        remainingIssues: validationData.summary?.violations ?? null,
        status: "Validated"
      };
      setProjectHistory(prev => [repairRecord, ...prev]);
      setProjectRepairMessage(`Repair applied to ${data.file_path}. Issue count in that file: ${data.before_issue_count} → ${data.after_issue_count}. Repaired copy rescanned.`);
    } catch (error) {
      setProjectRepairMessage(error.message || "Unable to apply or validate the repair.");
    }
  }

  // GEMINI AI ROOT CAUSE ANALYSIS
  async function analyzeIssue(issue) {
    const issueId = issue.id;

    setAnalyzingIssue(issueId);

    setAnalysisErrors(prev => ({
      ...prev,
      [issueId]: ""
    }));

    try {
      const response = await fetch(API_BASE_URL + "/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          violation: issue
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "AI analysis failed. Please try again."
        );
      }

      if (!data.success || !data.analysis) {
        throw new Error("The AI returned an invalid analysis.");
      }

      setAiAnalyses(prev => ({
        ...prev,
        [issueId]: data.analysis
      }));

    } catch (error) {
      setAnalysisErrors(prev => ({
        ...prev,
        [issueId]: error.message
      }));

    } finally {
      setAnalyzingIssue(null);
    }
  }

  // HUMAN APPROVAL OR REJECTION OF A PROPOSED REPAIR
  function updateRepairStatus(issueId, status) {
    setRepairStatuses(prev => ({
      ...prev,
      [issueId]: status
    }));

    setRepairMessages(prev => ({
      ...prev,
      [issueId]: status === "approved"
        ? "Repair approved. Copy the proposed code and apply it to a website you own or are authorised to edit."
        : "This proposed repair was rejected."
    }));
  }

  // COPY THE AI-GENERATED REPAIR CODE
  async function copyRepairCode(issueId) {
    const proposedCode = aiAnalyses[issueId]?.after_code;

    if (!proposedCode) {
      setRepairMessages(prev => ({
        ...prev,
        [issueId]: "No proposed code is available to copy."
      }));
      return;
    }

    try {
      await navigator.clipboard.writeText(proposedCode);
      setRepairMessages(prev => ({
        ...prev,
        [issueId]: "Proposed repair code copied. Apply it to your authorised website source before verification."
      }));
    } catch {
      setRepairMessages(prev => ({
        ...prev,
        [issueId]: "Automatic copy failed. Select and copy the proposed code manually."
      }));
    }
  }

  // RESCAN THE WEBSITE AFTER THE USER HAS APPLIED THE FIX
  async function verifyRepair(issue) {
    const issueId = issue.id;

    if (repairStatuses[issueId] !== "approved") {
      setRepairMessages(prev => ({
        ...prev,
        [issueId]: "Approve the proposed repair before starting verification."
      }));
      return;
    }

    setRepairStatuses(prev => ({
      ...prev,
      [issueId]: "verifying"
    }));
    setRepairMessages(prev => ({
      ...prev,
      [issueId]: "Rescanning the website..."
    }));
    setVerificationResult(null);

    try {
      const response = await fetch(API_BASE_URL + "/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: scanResult.url })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Verification scan failed.");
      }
      if (data.status === "blocked") {
        throw new Error(data.message || "Website access was blocked during verification.");
      }

      const violationStillExists = data.violations.some(
        item => item.id === issueId
      );

      setScanResult(data);
      setScanHistory(prev => [
        ...prev,
        { url: data.url, summary: data.summary }
      ]);

      if (violationStillExists) {
        const message = "The original violation is still detected. The repair has not been verified.";
        setRepairStatuses(prev => ({ ...prev, [issueId]: "failed" }));
        setRepairMessages(prev => ({ ...prev, [issueId]: message }));
        setVerificationResult({ status: "failed", issueId, message });
      } else {
        const message = "The original violation was not detected in the latest scan. This verifies only that rule on this scan; it does not certify full WCAG compliance.";
        setRepairStatuses(prev => ({ ...prev, [issueId]: "verified" }));
        setRepairMessages(prev => ({ ...prev, [issueId]: message }));
        setVerificationResult({ status: "verified", issueId, message });
      }
    } catch (error) {
      const message = error.message || "Unable to complete the verification scan.";
      setRepairStatuses(prev => ({ ...prev, [issueId]: "failed" }));
      setRepairMessages(prev => ({ ...prev, [issueId]: message }));
      setVerificationResult({ status: "failed", issueId, message });
    }
  }

  // DOWNLOAD A PORTABLE ACCESSIBILITY REPORT (JSON)
  function downloadAccessibilityReport() {
    const report = {
      application: "AccessAble AI",
      generatedAt: new Date().toISOString(),
      disclaimer: "Scores are heuristic indicators, not WCAG certification. Static project audits inspect HTML source only.",
      websiteScans: scanHistory,
      latestWebsiteScan: scanResult ? {
        url: scanResult.url,
        pageTitle: scanResult.pageTitle,
        summary: scanResult.summary,
        violations: scanResult.violations
      } : null,
      projectRepairs: projectHistory,
      latestProjectInspection: projectScanResult ? {
        projectId: projectResult?.project_id,
        summary: projectScanResult.summary,
        violations: projectScanResult.violations,
        note: projectScanResult.note
      } : null,
      originalProjectSummary,
      repairedCopyReady
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = `accessable-ai-report-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  }

  function downloadRepairHistory() {
    const headers = ["Date", "Project ID", "File", "Issue", "Before count", "After count", "Remaining project issues", "Status"];
    const rows = projectHistory.map(item => [item.date, item.projectId, item.file, item.issueId, item.beforeIssueCount, item.afterIssueCount, item.remainingIssues, item.status]);
    const csv = [headers, ...rows].map(row => row.map(value => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = `accessable-ai-repair-history-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  }

  // DISPLAY SCAN RESULTS
  const resultsPanel = scanResult && (
    <div className="scan-results">

      <div className="section-heading">
        <div>
          <span className="section-kicker">SCAN COMPLETED</span>
          <h2>{scanResult.pageTitle}</h2>
          <p>{scanResult.url}</p>
        </div>

        <div className="heading-icon">
          <ShieldCheck />
        </div>
      </div>

      {verificationResult && (
        <div
          className="notice"
          role="status"
          style={{
            margin: "16px 0",
            padding: "14px",
            borderRadius: "10px",
            border: verificationResult.status === "verified"
              ? "1px solid #22a06b"
              : "1px solid #d97706"
          }}
        >
          {verificationResult.status === "verified"
            ? <CheckCircle2 size={18} />
            : <AlertTriangle size={18} />}
          <strong>
            {verificationResult.status === "verified"
              ? "Repair check passed"
              : "Repair not verified"}
          </strong>
          <p>{verificationResult.message}</p>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <strong>{scanResult.summary.score}</strong>
          <span>Accessibility score*</span>
        </div>

        <div className="stat-card">
          <strong>{scanResult.summary.violations}</strong>
          <span>Violations</span>
        </div>

        <div className="stat-card">
          <strong>{scanResult.summary.affectedElements}</strong>
          <span>Affected elements</span>
        </div>

        <div className="stat-card">
          <strong>{scanResult.summary.passes}</strong>
          <span>Checks passed</span>
        </div>
      </div>

      <h3>Detected accessibility issues</h3>

      {scanResult.violations.length === 0 ? (
        <p>No violations were detected in this scan.</p>
      ) : (
        scanResult.violations.map((issue, index) => (
          <div className="issue-card" key={issue.id || index}>

            <AlertTriangle size={22} />

            <h3>{issue.help}</h3>

            <p>{issue.description}</p>

            <p>
              Impact: {issue.impact || "Not specified"}
            </p>

            <p>
              Affected elements: {issue.affectedElements}
            </p>

            {issue.helpUrl && (
              <a
                href={issue.helpUrl}
                target="_blank"
                rel="noreferrer"
              >
                View guidance
              </a>
            )}

            <button
              className="primary-button"
              type="button"
              onClick={() => analyzeIssue(issue)}
              disabled={analyzingIssue !== null}
            >
              <BrainCircuit size={17} />

              {analyzingIssue === issue.id
                ? "Analysing..."
                : aiAnalyses[issue.id]
                  ? "Analyse Again"
                  : "Analyse with AI"}
            </button>

            {analysisErrors[issue.id] && (
              <p className="notice">
                {analysisErrors[issue.id]}
              </p>
            )}

            {aiAnalyses[issue.id] && (
              <div
                className="ai-analysis"
                style={{
                  marginTop: "18px",
                  padding: "18px",
                  borderRadius: "12px",
                  background: dark ? "#252238" : "#f5f2ff",
                  border: "1px solid #d9ccff",
                  color: dark ? "#ffffff" : "#242033"
                }}
              >
                <h3>
                  <BrainCircuit size={20} />
                  AI Root Cause Analysis
                </h3>

                <p><strong>Root Cause:</strong></p>
                <p>{aiAnalyses[issue.id].root_cause}</p>

                <p><strong>WCAG Reference:</strong></p>
                <p>{aiAnalyses[issue.id].wcag_reference}</p>

                <p><strong>Severity:</strong></p>
                <p>{aiAnalyses[issue.id].severity}</p>

                <p><strong>Affected Element:</strong></p>
                <p>{aiAnalyses[issue.id].affected_element}</p>

                <p><strong>Recommended Fix:</strong></p>
                <p>{aiAnalyses[issue.id].recommended_fix}</p>

                <p><strong>Before Code:</strong></p>

                <pre style={{
                  overflowX: "auto",
                  whiteSpace: "pre-wrap",
                  padding: "12px",
                  borderRadius: "8px",
                  background: dark ? "#171522" : "#ffffff"
                }}>
                  <code>
                    {aiAnalyses[issue.id].before_code}
                  </code>
                </pre>

                <p><strong>Proposed After Code:</strong></p>

                <pre style={{
                  overflowX: "auto",
                  whiteSpace: "pre-wrap",
                  padding: "12px",
                  borderRadius: "8px",
                  background: dark ? "#171522" : "#ffffff"
                }}>
                  <code>
                    {aiAnalyses[issue.id].after_code}
                  </code>
                </pre>

                <p><strong>Validation:</strong></p>
                <p>{aiAnalyses[issue.id].validation}</p>

                <div style={{
                  display: "flex",
                  gap: "10px",
                  flexWrap: "wrap",
                  marginTop: "18px"
                }}>
                  <button
                    className="primary-button"
                    type="button"
                    onClick={() => updateRepairStatus(issue.id, "approved")}
                    disabled={repairStatuses[issue.id] === "approved" || repairStatuses[issue.id] === "verifying" || repairStatuses[issue.id] === "verified"}
                  >
                    <CheckCircle2 size={17} />
                    {repairStatuses[issue.id] === "approved" ? "Approved" : "Approve Repair"}
                  </button>

                  <button
                    className="secondary-button"
                    type="button"
                    onClick={() => updateRepairStatus(issue.id, "rejected")}
                    disabled={repairStatuses[issue.id] === "verifying" || repairStatuses[issue.id] === "verified"}
                  >
                    <X size={17} />
                    Reject
                  </button>
                </div>

                {repairStatuses[issue.id] === "approved" && (
                  <div style={{ marginTop: "14px" }}>
                    <p><strong>Human approval received.</strong></p>
                    <p>Copy this proposed code and apply it to a website you own or are authorised to edit. This app does not modify the remote website automatically.</p>

                    <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                      <button
                        className="secondary-button"
                        type="button"
                        onClick={() => copyRepairCode(issue.id)}
                      >
                        <Code2 size={17} /> Copy Proposed Code
                      </button>

                      <button
                        className="primary-button"
                        type="button"
                        onClick={() => verifyRepair(issue)}
                      >
                        <ShieldCheck size={17} /> I Applied the Fix — Verify
                      </button>
                    </div>
                  </div>
                )}

                {repairStatuses[issue.id] === "rejected" && (
                  <p className="notice">This proposed repair was rejected.</p>
                )}

                {repairStatuses[issue.id] === "verifying" && (
                  <p className="notice">Verification scan in progress...</p>
                )}

                {repairStatuses[issue.id] === "failed" && (
                  <p className="notice">Verification unsuccessful. {repairMessages[issue.id]}</p>
                )}

                {repairMessages[issue.id] && repairStatuses[issue.id] !== "failed" && (
                  <p className="helper-text">{repairMessages[issue.id]}</p>
                )}

                <p className="helper-text">
                  This is an AI-generated proposed repair.
                  It has not been applied to the original website.
                  Human approval and validation are required.
                </p>

              </div>
            )}

          </div>
        ))
      )}

      <p className="helper-text">
        *The score is a heuristic based on detected violations,
        not an official WCAG compliance certification.
        Incomplete checks: {scanResult.summary.incomplete}.
      </p>

    </div>
  );

  return (
    <div className={dark ? "app dark" : "app"}>

      <header className="navbar">

        <div
          className="brand"
          onClick={() => setActiveTab("home")}
        >
          <div className="brand-icon">
            <Accessibility size={27} />
          </div>

          <div>
            <div className="brand-name">
              AccessAble <span>AI</span>
            </div>

            <div className="brand-sub">
              Accessibility Intelligence Platform
            </div>
          </div>
        </div>

        <nav className={mobileMenu ? "nav-links open" : "nav-links"}>
          {navigation.map(item => (
            <button
              key={item.id}
              className={
                activeTab === item.id
                  ? "nav-link active"
                  : "nav-link"
              }
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenu(false);
              }}
            >
              <item.icon size={17} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="nav-actions">

          <button
            className="icon-button"
            onClick={() => setDark(!dark)}
            aria-label="Toggle theme"
          >
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <button className="profile-button">
            Get Started
          </button>

          <button
            className="icon-button menu-button"
            onClick={() => setMobileMenu(!mobileMenu)}
          >
            {mobileMenu ? <X /> : <Menu />}
          </button>

        </div>
      </header>

      <main>

        {/* HOME PAGE */}
        {activeTab === "home" && (
          <>

            <section className="hero">

              <div className="hero-content">

                <div className="eyebrow">
                  <Sparkles size={15} />
                  AI-POWERED ACCESSIBILITY
                </div>

                <h1>
                  Make the Web<br />
                  Accessible for <span>Everyone.</span>
                </h1>

                <p className="hero-description">
                  An autonomous AI platform that detects website
                  accessibility barriers, investigates root causes,
                  generates code repairs and validates improvements.
                </p>

                <div className="feature-pills">
                  <span><ScanSearch /> Auto Detect</span>
                  <span><Code2 /> AI Repair</span>
                  <span><ShieldCheck /> Validate</span>
                </div>

                <div className="hero-actions">

                  <button
                    className="primary-button"
                    onClick={() => setActiveTab("scan")}
                  >
                    Scan a Website <ArrowRight size={18} />
                  </button>

                  <button
                    className="secondary-button"
                    onClick={() => setActiveTab("agents")}
                  >
                    <BrainCircuit size={18} />
                    Explore AI Agents
                  </button>

                </div>
              </div>

              <div className="hero-visual">

                <div className="visual-glow" />

                <div className="repair-window">

                  <div className="window-bar">
                    <div className="window-dots">
                      <i /><i /><i />
                    </div>

                    <span>AI Repair Preview</span>

                    <span className="verified">
                      <CheckCircle2 size={14} />
                      Verified demo
                    </span>
                  </div>

                  <div className="comparison">

                    <div className="code-panel before">
                      <span className="panel-label">BEFORE</span>

                      <div className="broken-image">
                        <Image size={45} />
                      </div>

                      <code>&lt;img src="banner.jpg"&gt;</code>

                      <div className="issue-tag">
                        <AlertTriangle size={14} />
                        Missing alt text
                      </div>
                    </div>

                    <div className="comparison-arrow">
                      <ArrowRight />
                    </div>

                    <div className="code-panel after">
                      <span className="panel-label">AFTER</span>

                      <div className="broken-image">
                        <Image size={45} />
                      </div>

                      <code>
                        &lt;img src="banner.jpg"<br />
                        alt="Team working"&gt;
                      </code>

                      <div className="success-tag">
                        <CheckCircle2 size={14} />
                        Fix proposed
                      </div>
                    </div>

                  </div>

                  <div className="visual-footer">
                    <span>
                      <ShieldCheck size={16} />
                      Repair preview
                    </span>

                    <span>Human approval required</span>
                  </div>

                </div>
              </div>
            </section>

            <section className="main-content">

              <div className="scan-card">

                <div className="section-heading">
                  <div>
                    <span className="section-kicker">GET STARTED</span>
                    <h2>Analyse your website</h2>
                    <p>Find accessibility barriers in your website.</p>
                  </div>

                  <div className="heading-icon">
                    <Globe />
                  </div>
                </div>

                <form className="scan-form" onSubmit={startScan}>

                  <div className="url-input">
                    <Globe size={19} />

                    <input
                      type="url"
                      placeholder="https://example.com"
                      value={url}
                      onChange={e => {
                        setUrl(e.target.value);
                        setNotice("");
                      }}
                    />
                  </div>

                  <button
                    className="primary-button"
                    type="submit"
                    disabled={scanning}
                  >
                    <Search size={18} />
                    {scanning ? "Scanning..." : "Analyse Website"}
                  </button>

                </form>

                {notice && <p className="notice">{notice}</p>}

                {scanResult?.status === "blocked" ? (
                  <div className="notice">
                    <AlertTriangle size={20} />
                    <strong>Website access blocked</strong>
                    <p>{scanResult.message}</p>
                    <p>Try scanning another website.</p>
                  </div>
                ) : (
                  resultsPanel
                )}

                <div
                  className="upload-option"
                  style={{
                    display: "block",
                    marginTop: "24px",
                    padding: "20px",
                    border: "1px dashed #a78bfa",
                    borderRadius: "12px"
                  }}
                >
                  <h3>
                    <Upload size={19} style={{ verticalAlign: "middle" }} />
                    {" "}Upload Website Project
                  </h3>

                  <p>
                    Upload your website source code as a ZIP file.
                    Supported files include HTML, CSS, JavaScript and React source files.
                  </p>

                  <form onSubmit={uploadProject}>
                    <input
                      type="file"
                      accept=".zip,application/zip"
                      onChange={e => {
                        setProjectFile(e.target.files?.[0] || null);
                        setProjectResult(null);
                        setRepairedCopyReady(false);
                        setProjectScanResult(null);
                        setProjectRepairMessage("");
                        setUploadError("");
                      }}
                      style={{ margin: "12px 0", display: "block" }}
                    />

                    <button
                      type="submit"
                      className="primary-button"
                      disabled={uploading || !projectFile}
                    >
                      <Upload size={17} />
                      {uploading ? "Uploading..." : "Upload Project"}
                    </button>
                  </form>

                  {uploadError && (
                    <p className="notice" role="alert">{uploadError}</p>
                  )}

                  {projectResult && (
                    <div style={{ marginTop: "18px" }}>
                      <h3>Project Uploaded Successfully!</h3>
                      <p>Project: {projectResult.project_name}</p>
                      <p>Files extracted: {projectResult.files_extracted}</p>

                      <button
                        type="button"
                        className="primary-button"
                        onClick={downloadRepairedProject}
                        disabled={downloadingRepairedProject}
                        style={{ margin: "10px 0 14px" }}
                      >
                        <Upload size={16} />
                        {downloadingRepairedProject
                          ? "Preparing ZIP..."
                          : repairedCopyReady ? "Download Repaired Project" : "Download Project ZIP"}
                      </button>

                      <h4>Uploaded Files</h4>
                      <ul>
                        {projectResult.files.map((file, index) => (
                          <li key={`${file.path}-${index}`}>{file.path}</li>
                        ))}
                      </ul>

                      <button
                        type="button"
                        className="primary-button"
                        onClick={scanUploadedProject}
                        disabled={projectScanning}
                      >
                        <ScanSearch size={17} />
                        {projectScanning ? "Inspecting Project..." : "Inspect Accessibility"}
                      </button>

                      {projectRepairMessage && (
                        <p className="notice" role="status">{projectRepairMessage}</p>
                      )}

                      {projectScanResult && (
                        <div style={{ marginTop: "20px" }}>
                          <h3>{repairedCopyReady ? "Repair Validation Results" : "Source Inspection Results"}</h3>
                          {repairedCopyReady && originalProjectSummary && (
                            <div className="issue-card" style={{ marginBottom: "16px", borderLeft: "4px solid #16a34a" }}>
                              <h4>Before-and-after comparison</h4>
                              <div className="stats-grid">
                                <div className="stat-card"><strong>{originalProjectSummary.violations}</strong><span>Issues before</span></div>
                                <div className="stat-card"><strong>{projectScanResult.summary.violations}</strong><span>Issues after</span></div>
                                <div className="stat-card"><strong>{Math.max(0, originalProjectSummary.violations - projectScanResult.summary.violations)}</strong><span>Issues reduced</span></div>
                                <div className="stat-card"><strong>{originalProjectSummary.score} → {projectScanResult.summary.score}</strong><span>Heuristic score change</span></div>
                              </div>
                              <p role="status">{projectScanResult.summary.violations === 0 ? "No issues detected by the static HTML audit after repair." : "Some issues remain. Review the findings below."}</p>
                              <p className="helper-text">The score is a project-specific heuristic, not a WCAG certification. This audit checks static HTML only.</p>
                            </div>
                          )}
                          <div className="stats-grid">
                            <div className="stat-card">
                              <strong>{projectScanResult.summary.violations}</strong>
                              <span>Issues detected</span>
                            </div>
                            <div className="stat-card">
                              <strong>{projectScanResult.projectFilesInspected}</strong>
                              <span>HTML files inspected</span>
                            </div>
                            <div className="stat-card">
                              <strong>{projectScanResult.summary.score}</strong>
                              <span>Heuristic score</span>
                            </div>
                          </div>

                          {projectScanResult.violations.length === 0 ? (
                            <p>No issues were detected by this static HTML audit.</p>
                          ) : (
                            projectScanResult.violations.map((issue, index) => (
                              <div className="issue-card" key={`${issue.id}-${index}`}>
                                <AlertTriangle size={20} />
                                <h4>{issue.help}</h4>
                                <p>{issue.description}</p>
                                <p>Impact: {issue.impact}</p>
                                <p>File: {issue.nodes?.[0]?.filePath || "Not specified"}</p>
                                <pre style={{ overflowX: "auto", whiteSpace: "pre-wrap" }}>
                                  <code>{issue.nodes?.[0]?.html || "No source snippet available"}</code>
                                </pre>

                                <button
                                  type="button"
                                  className="primary-button"
                                  onClick={() => analyzeIssue(issue)}
                                  disabled={analyzingIssue !== null}
                                >
                                  <BrainCircuit size={16} />
                                  {analyzingIssue === issue.id ? "Analysing..." : "Analyse with Gemini"}
                                </button>

                                {aiAnalyses[issue.id] && (
                                  <div className="ai-analysis" style={{ marginTop: "12px" }}>
                                    <p><strong>Root cause:</strong> {aiAnalyses[issue.id].root_cause}</p>
                                    <p><strong>WCAG:</strong> {aiAnalyses[issue.id].wcag_reference}</p>
                                    <p><strong>Recommended fix:</strong> {aiAnalyses[issue.id].recommended_fix}</p>
                                    <p><strong>Proposed code:</strong></p>
                                    <pre style={{ overflowX: "auto", whiteSpace: "pre-wrap" }}>
                                      <code>{aiAnalyses[issue.id].after_code}</code>
                                    </pre>

                                    <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                                      <button
                                        type="button"
                                        className="primary-button"
                                        onClick={() => updateRepairStatus(issue.id, "approved")}
                                        disabled={repairStatuses[issue.id] === "approved"}
                                      >
                                        <CheckCircle2 size={16} />
                                        {repairStatuses[issue.id] === "approved" ? "Approved" : "Approve Repair"}
                                      </button>
                                      <button
                                        type="button"
                                        className="secondary-button"
                                        onClick={() => applyProjectRepair(issue)}
                                        disabled={repairStatuses[issue.id] !== "approved"}
                                      >
                                        <ShieldCheck size={16} /> Apply to Repaired Copy
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            ))
                          )}

                          <p className="helper-text">{projectScanResult.note || "Compare the original and repaired scan results."}</p>
                        </div>
                      )}

                      <p className="helper-text">
                        The uploaded HTML files are checked with a static source audit. Approved repairs are applied to a separate copy, which you can download as a ZIP after validation.
                      </p>
                    </div>
                  )}
                </div>

              </div>

              <div className="workflow-card">

                <div className="section-heading">
                  <div>
                    <span className="section-kicker">OUR PROCESS</span>
                    <h2>How AccessAble works</h2>
                  </div>
                </div>

                <div className="workflow">
                  {[
                    { icon: Globe, title: "Inspect", desc: "Load website" },
                    { icon: ScanSearch, title: "Audit", desc: "Detect issues" },
                    { icon: BrainCircuit, title: "Analyse", desc: "Find root causes" },
                    { icon: Code2, title: "Repair", desc: "Generate fixes" },
                    { icon: ShieldCheck, title: "Validate", desc: "Verify results" }
                  ].map((step, i) => (
                    <div className="workflow-step" key={step.title}>
                      <div className={`workflow-icon color-${i}`}>
                        <step.icon size={22} />
                      </div>

                      <strong>{step.title}</strong>
                      <small>{step.desc}</small>
                    </div>
                  ))}
                </div>

              </div>
            </section>

            <section className="stats-section">

              <div className="stats-heading">
                <div>
                  <span className="section-kicker">PLATFORM OVERVIEW</span>
                  <h2>Accessibility intelligence</h2>
                </div>

                <span className="demo-label">Live scan statistics</span>
              </div>

              <div className="stats-grid">

                {[
                  {
                    icon: Globe,
                    title: "Websites scanned",
                    value: scanHistory.length,
                    color: "purple"
                  },
                  {
                    icon: AlertTriangle,
                    title: "Issues detected",
                    value: scanHistory.reduce(
                      (total, scan) => total + scan.summary.violations, 0
                    ),
                    color: "orange"
                  },
                  {
                    icon: CheckCircle2,
                    title: "Repairs verified",
                    value: Object.values(repairStatuses).filter(status => status === "verified").length,
                    color: "green"
                  },
                  {
                    icon: ShieldCheck,
                    title: "Latest accessibility score",
                    value: scanHistory.length
                      ? scanHistory[scanHistory.length - 1].summary.score
                      : "—",
                    color: "blue"
                  }
                ].map(stat => (
                  <div className="stat-card" key={stat.title}>
                    <div className={`stat-icon ${stat.color}`}>
                      <stat.icon />
                    </div>

                    <strong>{stat.value}</strong>
                    <span>{stat.title}</span>
                  </div>
                ))}

              </div>
            </section>

            <section className="issue-section">

              <div className="section-heading">
                <div>
                  <span className="section-kicker">WHAT WE DETECT</span>
                  <h2>Accessibility barriers we investigate</h2>
                </div>
              </div>

              <div className="issue-grid">
                {[
                  { icon: Image, title: "Missing alt text", desc: "Images without meaningful text alternatives." },
                  { icon: Contrast, title: "Poor colour contrast", desc: "Text that is difficult to distinguish." },
                  { icon: Keyboard, title: "Keyboard navigation", desc: "Controls that cannot be reached or used by keyboard." },
                  { icon: Eye, title: "Form accessibility", desc: "Missing labels and unclear input instructions." }
                ].map(item => (
                  <div className="issue-card" key={item.title}>
                    <item.icon size={23} />
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                    <ChevronRight size={17} className="issue-arrow" />
                  </div>
                ))}
              </div>

            </section>

          </>
        )}

        {/* SCANNER PAGE */}
        {activeTab === "scan" && (
          <section className="page-section">

            <span className="section-kicker">ACCESSIBILITY AUDIT</span>

            <h1>Website Scanner</h1>

            <p>
              Enter a website address to begin an accessibility assessment.
            </p>

            <div className="scan-card standalone">

              <form className="scan-form" onSubmit={startScan}>

                <div className="url-input">
                  <Globe size={19} />

                  <input
                    type="url"
                    placeholder="https://example.com"
                    value={url}
                    onChange={e => {
                      setUrl(e.target.value);
                      setNotice("");
                    }}
                  />
                </div>

                <button
                  className="primary-button"
                  type="submit"
                  disabled={scanning}
                >
                  <ScanSearch size={18} />
                  {scanning ? "Scanning..." : "Scan Website"}
                </button>

              </form>

              {notice && <p className="notice">{notice}</p>}

              {scanResult?.status === "blocked" ? (
                <div className="notice">
                  <AlertTriangle size={20} />
                  <strong>Website access blocked</strong>
                  <p>{scanResult.message}</p>
                  <p>Try scanning another website.</p>
                </div>
              ) : (
                resultsPanel
              )}

            </div>
          </section>
        )}

        {/* AI AGENTS PAGE */}
        {activeTab === "agents" && (
          <section className="page-section">

            <span className="section-kicker">AUTONOMOUS WORKFLOW</span>

            <h1>AI Agent Centre</h1>

            <p>
              Meet the specialised agents responsible for accessibility
              analysis and repair.
            </p>

            <div className="agent-grid">
              {[
                ["01", "Website Inspection Agent", "Inspects page structure, elements and interactions.", Globe],
                ["02", "Accessibility Audit Agent", "Identifies WCAG-related accessibility violations.", ScanSearch],
                ["03", "Root Cause Analysis Agent", "Investigates the causes of detected issues.", BrainCircuit],
                ["04", "Autonomous Repair Agent", "Generates targeted accessibility code patches.", Code2],
                ["05", "Validation Agent", "Rescans and tests proposed improvements.", ShieldCheck]
              ].map(([num, title, desc, Icon]) => (
                <div className="agent-card" key={num}>

                  <div className="agent-top">
                    <span>{num}</span>
                    <Icon size={25} />
                  </div>

                  <h3>{title}</h3>
                  <p>{desc}</p>

                  <span className="agent-status">
                    {num === "03" ? "Connected to Gemini AI" : "Ready for integration"}
                  </span>

                </div>
              ))}
            </div>

          </section>
        )}

        {/* REPORTS PAGE */}
        {activeTab === "reports" && (
          <section className="page-section">
            <span className="section-kicker">ANALYTICS & HISTORY</span>
            <h1>Accessibility Reports</h1>
            <p>Review recent website scans, source repairs and validation outcomes. History is kept in this browser session.</p>

            <div className="stats-grid">
              <div className="stat-card"><strong>{scanHistory.length}</strong><span>Website scans</span></div>
              <div className="stat-card"><strong>{projectHistory.length}</strong><span>Repairs recorded</span></div>
              <div className="stat-card"><strong>{projectHistory.filter(item => item.status === "Validated").length}</strong><span>Validated repairs</span></div>
            </div>

            <div className="issue-card" style={{ marginTop: "20px" }}>
              <h3><FileText size={20} /> Download reports</h3>
              <p>Export the current scan summary and repair history for documentation or your hackathon presentation.</p>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <button className="primary-button" type="button" onClick={downloadAccessibilityReport}>
                  <FileText size={17} /> Download Full Report (JSON)
                </button>
                <button className="secondary-button" type="button" onClick={downloadRepairHistory} disabled={projectHistory.length === 0}>
                  <FileText size={17} /> Export Repair History (CSV)
                </button>
              </div>
            </div>

            <div className="issue-card" style={{ marginTop: "20px" }}>
              <h3>Repair history</h3>
              {projectHistory.length === 0 ? (
                <p>No repairs recorded in this browser session yet. Apply and validate a repair to populate this table.</p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                    <thead><tr><th>Date</th><th>File</th><th>Issue</th><th>Before → After</th><th>Status</th></tr></thead>
                    <tbody>{projectHistory.map(item => (
                      <tr key={item.id}>
                        <td>{new Date(item.date).toLocaleString()}</td>
                        <td>{item.file}</td>
                        <td>{item.issueId}</td>
                        <td>{item.beforeIssueCount} → {item.afterIssueCount}</td>
                        <td>{item.status}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="issue-card" style={{ marginTop: "20px" }}>
              <h3>Website scan history</h3>
              {scanHistory.length === 0 ? <p>No website scans recorded in this browser session yet.</p> : (
                <ul>{scanHistory.map((item, index) => (
                  <li key={`${item.url}-${index}`}>{item.url} — {item.summary?.violations ?? "N/A"} violations, score {item.summary?.score ?? "N/A"}</li>
                ))}</ul>
              )}
            </div>
            <p className="helper-text">Reports are generated from data held in the current browser session. Refreshing the page clears this session history. Scores are heuristic and do not certify WCAG compliance.</p>
          </section>
        )}

      </main>

      <footer className="footer">

        <div className="brand">
          <div className="brand-icon">
            <Accessibility size={22} />
          </div>

          <strong>
            AccessAble <span>AI</span>
          </strong>
        </div>

        <p>
          Building a more accessible web, one repair at a time.
        </p>

        <span>
          © 2026 AccessAble AI · Accessibility engineering platform
        </span>

      </footer>

    </div>
  );
}

export default App;
