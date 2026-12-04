import React, { useState, useEffect } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const THEME_STYLES = `
  :root, [data-theme="dark"] {
    --bg-body: #060913;
    --bg-shell:
      radial-gradient(ellipse 80% 45% at 15% -10%, rgba(56, 189, 248, 0.12), transparent),
      radial-gradient(ellipse 60% 40% at 85% 0%, rgba(99, 102, 241, 0.11), transparent),
      #060913;
    --bg-surface: rgba(15, 23, 42, 0.78);
    --bg-subcard: rgba(9, 13, 24, 0.78);
    --bg-subcard-hover: rgba(13, 19, 34, 0.92);
    --bg-input: rgba(9, 13, 24, 0.9);
    --bg-pill-bar: rgba(15, 23, 42, 0.55);
    --bg-pill-hover: rgba(30, 41, 59, 0.7);
    --bg-bot-msg: rgba(30, 41, 59, 0.85);
    --bg-track: #1e293b;
    --border-hairline: rgba(148, 163, 184, 0.14);
    --border-sub: rgba(148, 163, 184, 0.11);
    --border-input: rgba(148, 163, 184, 0.22);
    --text-main: #f8fafc;
    --text-body: #f1f5f9;
    --text-secondary: #cbd5e1;
    --text-muted: #94a3b8;
    --text-subtle: #64748b;
    --accent-cyan: #38bdf8;
    --accent-indigo: #818cf8;
    --shadow-surface: 0 10px 30px rgba(0, 0, 0, 0.4);
    --brand-gradient: linear-gradient(100deg, #f8fafc 10%, #38bdf8 55%, #818cf8 100%);
  }

  [data-theme="light"] {
    --bg-body: #f1f5f9;
    --bg-shell:
      radial-gradient(ellipse 80% 45% at 15% -10%, rgba(14, 165, 233, 0.12), transparent),
      radial-gradient(ellipse 60% 40% at 85% 0%, rgba(99, 102, 241, 0.10), transparent),
      #f8fafc;
    --bg-surface: rgba(255, 255, 255, 0.92);
    --bg-subcard: #f8fafc;
    --bg-subcard-hover: #f1f5f9;
    --bg-input: #ffffff;
    --bg-pill-bar: rgba(226, 232, 240, 0.65);
    --bg-pill-hover: rgba(203, 213, 225, 0.6);
    --bg-bot-msg: #e2e8f0;
    --bg-track: #e2e8f0;
    --border-hairline: rgba(15, 23, 42, 0.1);
    --border-sub: rgba(15, 23, 42, 0.08);
    --border-input: rgba(15, 23, 42, 0.18);
    --text-main: #0f172a;
    --text-body: #1e293b;
    --text-secondary: #334155;
    --text-muted: #475569;
    --text-subtle: #64748b;
    --accent-cyan: #0284c7;
    --accent-indigo: #4f46e5;
    --shadow-surface: 0 8px 24px rgba(15, 23, 42, 0.06);
    --brand-gradient: linear-gradient(100deg, #0f172a 10%, #0284c7 55%, #4f46e5 100%);
  }

  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg-body); color: var(--text-main); -webkit-font-smoothing: antialiased; }
  .ct-shell {
    min-height: 100vh;
    background: var(--bg-shell);
    font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', Roboto, sans-serif;
    color: var(--text-body);
    transition: background 0.2s ease, color 0.2s ease;
  }
  .ct-container {
    max-width: 1220px;
    margin: 0 auto;
    padding: 20px 24px 48px;
  }
  .ct-surface {
    background: var(--bg-surface);
    border: 1px solid var(--border-hairline);
    box-shadow: var(--shadow-surface);
    border-radius: 12px;
    transition: border-color 0.18s ease, background-color 0.2s ease;
  }
  .ct-surface:hover {
    border-color: rgba(56, 189, 248, 0.35);
  }
  .ct-subcard {
    background: var(--bg-subcard);
    border: 1px solid var(--border-sub);
    border-radius: 10px;
    transition: border-color 0.16s ease, background-color 0.16s ease;
  }
  .ct-subcard:hover {
    border-color: rgba(56, 189, 248, 0.32);
    background: var(--bg-subcard-hover);
  }
  .ct-input {
    background: var(--bg-input);
    border: 1px solid var(--border-input);
    color: var(--text-main);
    border-radius: 8px;
    padding: 9px 12px;
    font-size: 13.5px;
    outline: none;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }
  .ct-input:focus {
    border-color: var(--accent-cyan);
    box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.18);
  }
  .ct-btn {
    border: none;
    border-radius: 8px;
    font-weight: 600;
    font-size: 13px;
    cursor: pointer;
    transition: transform 0.12s ease, box-shadow 0.16s ease, opacity 0.15s ease;
    will-change: transform;
  }
  .ct-btn:hover:not(:disabled) {
    transform: translateY(-1px);
  }
  .ct-btn:active:not(:disabled) {
    transform: translateY(0);
  }
  .ct-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .ct-btn-primary {
    background: linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%);
    color: #ffffff;
    box-shadow: 0 4px 14px rgba(14, 165, 233, 0.25);
  }
  .ct-btn-primary:hover:not(:disabled) {
    box-shadow: 0 6px 20px rgba(99, 102, 241, 0.4);
  }
  .ct-btn-emerald {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: #ffffff;
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.22);
  }
  .ct-btn-emerald:hover:not(:disabled) {
    box-shadow: 0 6px 18px rgba(16, 185, 129, 0.38);
  }
  .ct-btn-danger {
    background: rgba(239, 68, 68, 0.14);
    color: #ef4444;
    border: 1px solid rgba(239, 68, 68, 0.35);
  }
  .ct-btn-danger:hover:not(:disabled) {
    background: #ef4444;
    color: #ffffff;
  }
  .ct-nav-pill {
    padding: 8px 16px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid transparent;
    background: transparent;
    color: var(--text-muted);
    transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
  }
  .ct-nav-pill:hover {
    color: var(--text-main);
    background: var(--bg-pill-hover);
  }
  .ct-nav-pill-active {
    background: linear-gradient(135deg, rgba(14, 165, 233, 0.16), rgba(99, 102, 241, 0.18));
    color: var(--text-main);
    border-color: rgba(14, 165, 233, 0.45);
    box-shadow: 0 0 14px rgba(14, 165, 233, 0.15);
  }
  .ct-brand-text {
    background: var(--brand-gradient);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .ct-num {
    font-variant-numeric: tabular-nums;
  }
`;

export default function App() {
  // Light / Dark Theme State
  const [theme, setTheme] = useState(() => localStorage.getItem("ct_theme") || "dark");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("ct_theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === "dark" ? "light" : "dark"));

  // Public QR Verification State (?verify=CTS-OD-...)
  const verifyParam = new URLSearchParams(window.location.search).get("verify");
  const [verifyData, setVerifyData] = useState(null);
  const [verifyError, setVerifyError] = useState("");
  const [verifyLoading, setVerifyLoading] = useState(Boolean(verifyParam));

  const [token, setToken] = useState(() => localStorage.getItem("ct_token") || "");
  const [authUser, setAuthUser] = useState(() => {
    const saved = localStorage.getItem("ct_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [loginForm, setLoginForm] = useState({ identifier: "", password: "" });
  const [loginLoading, setLoginLoading] = useState(false);

  const [tab, setTab] = useState("ai");
  const [data, setData] = useState({
    current_user: null,
    users: [],
    docs: [],
    ods: [],
    achievements: [],
    questions: [],
    drives: [],
    applications: [],
    od_templates: [],
    permissions: [],
  });
  const [toast, setToast] = useState("");

  // Module 1 States (Chatbot & Knowledge Base File Upload)
  const [question, setQuestion] = useState("");
  const [askingAI, setAskingAI] = useState(false);
  const [chatHistory, setChatHistory] = useState([
    { sender: "bot", text: "Welcome to CT Sphere AI Helpdesk (PSGCAS). Ask about syllabus units, exam schedules, or department circulars." },
  ]);
  const [docForm, setDocForm] = useState({ title: "", category: "Syllabus", content: "" });
  const [docFile, setDocFile] = useState(null);

  // Module 2 States (OD Templates, Form & Official QR Pass Modal)
  const [odForm, setOdForm] = useState({
    template_type: "Technical Symposium / Hackathon",
    event_name: "",
    event_date: "",
    letter_body: "",
  });
  const [issuedPass, setIssuedPass] = useState(null);

  // Module 3 States (Private Student Portfolio File Upload)
  const [achForm, setAchForm] = useState({ title: "", category: "Certification", skills: "", proof_url: "" });
  const [achFile, setAchFile] = useState(null);

  // Module 4 States (Direct Student Placement Training & Career Guidance)
  const [practiceCat, setPracticeCat] = useState("General Aptitude");
  const [generating, setGenerating] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [qForm, setQForm] = useState({
    category: "General Aptitude",
    question: "",
    option_a: "",
    option_b: "",
    option_c: "",
    option_d: "",
    correct_option: "A",
  });
  const [guidanceInput, setGuidanceInput] = useState({
    cgpa: 8.65,
    skills: "Python, React, SQL",
    interest_area: "Full-Stack & AI",
    practice_score_percent: 80,
  });
  const [guidanceResult, setGuidanceResult] = useState(null);
  const [driveForm, setDriveForm] = useState({
    company_name: "",
    role_title: "",
    package_lpa: "",
    min_cgpa: 7.5,
    max_backlogs: 0,
  });

  // Module 5 States (Admin Account Management)
  const [userForm, setUserForm] = useState({
    name: "",
    register_number: "",
    email: "",
    initial_password: "",
    role: "student",
    cgpa: 8.0,
    attendance_percent: 85.0,
    active_backlogs: 0,
  });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  // Public QR Verification Lookup
  useEffect(() => {
    if (!verifyParam) return;
    setVerifyLoading(true);
    fetch(`${API_URL}/api/od/verify/${encodeURIComponent(verifyParam)}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.detail || "Invalid OD Pass");
        setVerifyData(json);
      })
      .catch((err) => setVerifyError(err.message))
      .finally(() => setVerifyLoading(false));
  }, [verifyParam]);

  const handleLogout = () => {
    localStorage.removeItem("ct_token");
    localStorage.removeItem("ct_user");
    setToken("");
    setAuthUser(null);
    setIssuedPass(null);
  };

  const fetchState = async (activeToken = token) => {
    if (!activeToken) return;
    try {
      const res = await fetch(`${API_URL}/api/state`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (res.status === 401) {
        handleLogout();
        notify("Session expired. Please log in again.");
        return;
      }
      const json = await res.json();
      setData(json);
    } catch {
      notify("Connecting to backend...");
    }
  };

  useEffect(() => {
    if (token && !verifyParam) {
      fetchState(token);
    }
  }, [token, verifyParam]);

  const ThemeToggleBtn = (
    <button
      type="button"
      onClick={toggleTheme}
      className="ct-btn"
      title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
      style={{
        padding: "6px 12px",
        borderRadius: "999px",
        background: "var(--bg-subcard)",
        color: "var(--text-main)",
        border: "1px solid var(--border-input)",
        fontSize: "12px",
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
      }}
    >
      {theme === "dark" ? "☀ Light" : "☾ Dark"}
    </button>
  );

  // --- PUBLIC QR VERIFICATION SCREEN (ZERO LOGIN) ---
  if (verifyParam) {
    return (
      <div className="ct-shell" style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
        <style>{THEME_STYLES}</style>
        <div style={{ background: "#ffffff", color: "#0f172a", padding: "30px", borderRadius: "12px", maxWidth: "480px", width: "100%", boxShadow: "0 24px 50px rgba(0,0,0,0.35)" }}>
          <h2 style={{ margin: "0 0 4px", fontSize: "20px", fontWeight: "800" }}>PSG College of Arts & Science (PSGCAS)</h2>
          <div style={{ fontSize: "13px", color: "#475569", marginBottom: "18px" }}>Department of Computer Technology (Est. 2015) • Official OD Pass Verification</div>

          {verifyLoading && <p>Verifying cryptographic signature...</p>}

          {verifyError && (
            <div style={{ background: "#fee2e2", color: "#991b1b", padding: "14px", borderRadius: "8px", border: "1px solid #ef4444", fontWeight: "600" }}>
              INVALID PASS: {verifyError}
            </div>
          )}

          {verifyData && (
            <div>
              <div style={{ background: verifyData.valid ? "#dcfce7" : "#fee2e2", color: verifyData.valid ? "#166534" : "#991b1b", padding: "12px", borderRadius: "8px", fontWeight: "bold", marginBottom: "16px", textAlign: "center" }}>
                {verifyData.valid ? "AUTHENTIC & HOD-APPROVED OD PASS" : "SIGNATURE MISMATCH — INVALID PASS"}
              </div>
              <div className="ct-num" style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "14px", background: "#f8fafc", padding: "14px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                <div><strong>Pass Code:</strong> {verifyData.pass_number}</div>
                <div><strong>Student:</strong> {verifyData.student_name} ({verifyData.register_number})</div>
                <div><strong>Event:</strong> {verifyData.event_name}</div>
                <div><strong>Approved Date:</strong> {verifyData.event_date}</div>
                <div><strong>Advisor Endorsed:</strong> {verifyData.advisor_approved_at}</div>
                <div><strong>HOD Authorized:</strong> {verifyData.hod_approved_at}</div>
              </div>
            </div>
          )}

          <button
            className="ct-btn"
            onClick={() => {
              window.location.href = window.location.origin;
            }}
            style={{ marginTop: "20px", width: "100%", padding: "11px", background: "#0f172a", color: "#fff" }}
          >
            Open CT Sphere Portal
          </button>
        </div>
      </div>
    );
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginForm.identifier.trim() || !loginForm.password) return;
    setLoginLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginForm),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(`Login Failed: ${json.detail}`);
        setLoginLoading(false);
        return;
      }
      localStorage.setItem("ct_token", json.access_token);
      localStorage.setItem("ct_user", JSON.stringify(json.user));
      setToken(json.access_token);
      setAuthUser(json.user);
      setGuidanceInput((prev) => ({
        ...prev,
        cgpa: Number(json.user.cgpa) || 8.0,
      }));
      setLoginForm({ identifier: "", password: "" });
      notify(`Welcome, ${json.user.name}`);
    } catch {
      notify("Unable to reach server.");
    }
    setLoginLoading(false);
  };

  const apiPost = async (path, body = {}) => {
    const res = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (res.status === 401) {
      handleLogout();
      notify("Session expired. Please log in again.");
      return null;
    }
    if (!res.ok) {
      notify(`Error: ${json.detail}`);
      return null;
    }
    if (json.message) notify(json.message);
    await fetchState();
    return json;
  };

  const apiUpload = async (path, formData) => {
    const res = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const json = await res.json();
    if (res.status === 401) {
      handleLogout();
      notify("Session expired. Please log in again.");
      return null;
    }
    if (!res.ok) {
      notify(`Error: ${json.detail}`);
      return null;
    }
    if (json.message) notify(json.message);
    await fetchState();
    return json;
  };

  const apiPatch = async (path, body = {}) => {
    const res = await fetch(`${API_URL}${path}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok) {
      notify(`Error: ${json.detail}`);
      return null;
    }
    if (json.message) notify(json.message);
    await fetchState();
    return json;
  };

  const apiDelete = async (path) => {
    const res = await fetch(`${API_URL}${path}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = await res.json();
    if (!res.ok) {
      notify(`Error: ${json.detail}`);
      return null;
    }
    if (json.message) notify(json.message);
    await fetchState();
    return json;
  };

  const handleViewOfficialPass = async (odId) => {
    try {
      const res = await fetch(`${API_URL}/api/od/${odId}/issue`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok) {
        notify(`Error: ${json.detail}`);
        return;
      }
      setIssuedPass(json);
    } catch {
      notify("Failed to load official OD pass.");
    }
  };

  // --- LOGIN SCREEN ---
  if (!token || !authUser) {
    return (
      <div className="ct-shell" style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
        <style>{THEME_STYLES}</style>
        <div className="ct-surface" style={{ padding: "34px", width: "100%", maxWidth: "420px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <h1 className="ct-brand-text" style={{ margin: 0, fontSize: "28px", fontWeight: "800", letterSpacing: "-0.6px" }}>
                CT Sphere
              </h1>
              <span style={{ fontSize: "11px", padding: "3px 9px", borderRadius: "999px", background: "rgba(14, 165, 233, 0.12)", border: "1px solid rgba(14, 165, 233, 0.35)", color: "var(--accent-cyan)", fontWeight: "600" }}>
                Est. 2015
              </span>
            </div>
            {ThemeToggleBtn}
          </div>
          <p style={{ margin: "0 0 22px", fontSize: "13px", color: "var(--text-muted)", lineHeight: "1.45" }}>
            Department of Computer Technology • PSG College of Arts & Science
          </p>

          {toast && (
            <div style={{ background: "rgba(239, 68, 68, 0.14)", border: "1px solid rgba(239, 68, 68, 0.45)", color: "#ef4444", padding: "10px 12px", borderRadius: "8px", marginBottom: "16px", fontSize: "13px", fontWeight: "600" }}>
              {toast}
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div>
              <label style={{ display: "block", fontSize: "12.5px", color: "var(--text-secondary)", marginBottom: "5px", fontWeight: "500" }}>Register Number or Email</label>
              <input
                required
                className="ct-input"
                placeholder="e.g. 711523205012 or FAC101"
                value={loginForm.identifier}
                onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })}
                style={{ width: "100%" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "12.5px", color: "var(--text-secondary)", marginBottom: "5px", fontWeight: "500" }}>Password</label>
              <input
                required
                type="password"
                className="ct-input"
                placeholder="Enter password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                style={{ width: "100%" }}
              />
            </div>
            <button
              type="submit"
              disabled={loginLoading}
              className="ct-btn ct-btn-primary"
              style={{ marginTop: "4px", padding: "11px" }}
            >
              {loginLoading ? "Signing In..." : "Sign In to Portal"}
            </button>
          </form>

          <div className="ct-num" style={{ marginTop: "22px", paddingTop: "14px", borderTop: "1px solid var(--border-hairline)", fontSize: "12px", color: "var(--text-muted)", lineHeight: "1.6" }}>
            <div style={{ color: "var(--text-secondary)", fontWeight: "600", marginBottom: "2px" }}>Portal Access (Password: <code>ctsphere123</code>)</div>
            <div>Student: <code>711523205012</code> • Advisor: <code>FAC101</code></div>
            <div>HOD: <code>HOD301</code> • Admin: <code>ADM001</code></div>
          </div>
        </div>
      </div>
    );
  }

  const profile = data.users.find((u) => u.id === authUser.id) || authUser;
  const role = profile.role;
  const isStaff = ["advisor", "hod", "admin"].includes(role);
  const can = (perm) => (data.permissions || []).includes(perm);
  const studentAtt = Number(profile.attendance_percent ?? 0);
  const studentCgpa = Number(profile.cgpa ?? 0);
  const studentBacklogs = Number(profile.active_backlogs ?? 0);

  // KPI Metrics for Header Strip
  const approvedOdsCount = data.ods.filter((o) => o.status === "APPROVED").length;
  const pendingOdsCount = data.ods.filter((o) => o.status !== "APPROVED").length;
  const unverifiedAchCount = data.achievements.filter((a) => !a.verified).length;
  const totalStudentsCount = data.users.filter((u) => u.role === "student").length;

  const applyTemplateToForm = (templateTitle, evName = odForm.event_name, evDate = odForm.event_date) => {
    const tpl = (data.od_templates || []).find((t) => t.title === templateTitle);
    if (!tpl) {
      setOdForm((prev) => ({ ...prev, template_type: templateTitle }));
      return;
    }
    const filled = tpl.body
      .replaceAll("{student_name}", profile.name)
      .replaceAll("{event_name}", evName || "[Event Name]")
      .replaceAll("{event_date}", evDate || "[Event Date]");
    setOdForm({
      template_type: templateTitle,
      event_name: evName,
      event_date: evDate,
      letter_body: filled,
    });
  };

  const handleAskAI = async (e) => {
    e.preventDefault();
    if (!question.trim() || askingAI) return;
    const q = question;
    setQuestion("");
    setAskingAI(true);
    setChatHistory((prev) => [...prev, { sender: "user", text: q }]);
    const res = await apiPost("/api/ai/ask", { question: q });
    if (res?.answer) setChatHistory((prev) => [...prev, { sender: "bot", text: res.answer }]);
    setAskingAI(false);
  };

  const handleGenerateQuestions = async () => {
    setGenerating(true);
    await apiPost("/api/questions/generate", { category: practiceCat, count: 5 });
    setGenerating(false);
  };

  const handleCareerGuidance = async (e) => {
    e.preventDefault();
    const res = await apiPost("/api/career-guidance", guidanceInput);
    if (res) setGuidanceResult(res);
  };

  const filteredQuestions = data.questions.filter((q) => q.category === practiceCat);
  const qrVerifyUrl = issuedPass
    ? "https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=" +
      encodeURIComponent(window.location.origin + "/?verify=" + issuedPass.pass_number)
    : "";

  return (
    <div className="ct-shell">
      <style>{THEME_STYLES}</style>
      <div className="ct-container">
        {/* TOP HEADER */}
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--border-hairline)", paddingBottom: "16px", marginBottom: "18px", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <h1 className="ct-brand-text" style={{ margin: 0, fontSize: "25px", fontWeight: "800", letterSpacing: "-0.5px" }}>
                CT Sphere
              </h1>
              <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "999px", background: "rgba(14, 165, 233, 0.12)", border: "1px solid rgba(14, 165, 233, 0.35)", color: "var(--accent-cyan)", fontWeight: "600" }}>
                Est. 2015
              </span>
              <span style={{ fontSize: "12px", color: "var(--text-subtle)", fontWeight: "500" }}>• PSGCAS</span>
            </div>
            <div className="ct-num" style={{ fontSize: "13px", color: "var(--text-muted)", marginTop: "3px" }}>
              Department of Computer Technology • <strong style={{ color: "var(--text-main)" }}>{profile.name}</strong> ({profile.register_number})
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            {ThemeToggleBtn}
            <span style={{ padding: "5px 12px", borderRadius: "999px", background: "rgba(14, 165, 233, 0.1)", color: "var(--accent-cyan)", border: "1px solid rgba(14, 165, 233, 0.35)", fontSize: "12px", fontWeight: "700", letterSpacing: "0.4px" }}>
              {role.toUpperCase()}
            </span>
            <button className="ct-btn ct-btn-danger" onClick={handleLogout} style={{ padding: "6px 14px" }}>
              Logout
            </button>
          </div>
        </header>

        {/* COMPACT KPI SUMMARY STRIP */}
        <section className="ct-num" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "12px", marginBottom: "20px" }}>
          {role === "student" ? (
            <>
              <div className="ct-subcard" style={{ padding: "12px 14px" }}>
                <div style={{ fontSize: "11.5px", color: "var(--text-muted)", fontWeight: "600" }}>ATTENDANCE (MIN 75%)</div>
                <div style={{ fontSize: "20px", fontWeight: "800", color: studentAtt >= 75 ? "#10b981" : "#ef4444", marginTop: "2px" }}>
                  {studentAtt.toFixed(1)}%
                </div>
                <div style={{ height: "4px", background: "var(--bg-track)", borderRadius: "99px", marginTop: "6px", overflow: "hidden" }}>
                  <div style={{ width: `${Math.min(100, studentAtt)}%`, height: "100%", background: studentAtt >= 75 ? "#10b981" : "#ef4444" }} />
                </div>
              </div>
              <div className="ct-subcard" style={{ padding: "12px 14px" }}>
                <div style={{ fontSize: "11.5px", color: "var(--text-muted)", fontWeight: "600" }}>CURRENT CGPA</div>
                <div style={{ fontSize: "20px", fontWeight: "800", color: "var(--accent-cyan)", marginTop: "2px" }}>{studentCgpa.toFixed(2)}</div>
                <div style={{ fontSize: "11px", color: "var(--text-subtle)", marginTop: "4px" }}>Placement Eligibility Gate</div>
              </div>
              <div className="ct-subcard" style={{ padding: "12px 14px" }}>
                <div style={{ fontSize: "11.5px", color: "var(--text-muted)", fontWeight: "600" }}>ACTIVE BACKLOGS</div>
                <div style={{ fontSize: "20px", fontWeight: "800", color: studentBacklogs === 0 ? "var(--text-main)" : "#f59e0b", marginTop: "2px" }}>{studentBacklogs}</div>
                <div style={{ fontSize: "11px", color: "var(--text-subtle)", marginTop: "4px" }}>{studentBacklogs === 0 ? "Clear Standing" : "Arrear Pending"}</div>
              </div>
              <div className="ct-subcard" style={{ padding: "12px 14px" }}>
                <div style={{ fontSize: "11.5px", color: "var(--text-muted)", fontWeight: "600" }}>APPROVED OD PASSES</div>
                <div style={{ fontSize: "20px", fontWeight: "800", color: "var(--accent-indigo)", marginTop: "2px" }}>{approvedOdsCount}</div>
                <div style={{ fontSize: "11px", color: "var(--text-subtle)", marginTop: "4px" }}>{data.achievements.length} Portfolio Items</div>
              </div>
            </>
          ) : (
            <>
              <div className="ct-subcard" style={{ padding: "12px 14px" }}>
                <div style={{ fontSize: "11.5px", color: "var(--text-muted)", fontWeight: "600" }}>PENDING OD APPROVALS</div>
                <div style={{ fontSize: "20px", fontWeight: "800", color: pendingOdsCount > 0 ? "#f59e0b" : "#10b981", marginTop: "2px" }}>{pendingOdsCount}</div>
                <div style={{ fontSize: "11px", color: "var(--text-subtle)", marginTop: "4px" }}>{approvedOdsCount} Officially Issued</div>
              </div>
              <div className="ct-subcard" style={{ padding: "12px 14px" }}>
                <div style={{ fontSize: "11.5px", color: "var(--text-muted)", fontWeight: "600" }}>PORTFOLIO VERIFICATIONS</div>
                <div style={{ fontSize: "20px", fontWeight: "800", color: unverifiedAchCount > 0 ? "var(--accent-cyan)" : "#10b981", marginTop: "2px" }}>{unverifiedAchCount}</div>
                <div style={{ fontSize: "11px", color: "var(--text-subtle)", marginTop: "4px" }}>Awaiting Staff Review</div>
              </div>
              <div className="ct-subcard" style={{ padding: "12px 14px" }}>
                <div style={{ fontSize: "11.5px", color: "var(--text-muted)", fontWeight: "600" }}>ENROLLED STUDENTS</div>
                <div style={{ fontSize: "20px", fontWeight: "800", color: "var(--text-main)", marginTop: "2px" }}>{totalStudentsCount}</div>
                <div style={{ fontSize: "11px", color: "var(--text-subtle)", marginTop: "4px" }}>Department Roster</div>
              </div>
              <div className="ct-subcard" style={{ padding: "12px 14px" }}>
                <div style={{ fontSize: "11.5px", color: "var(--text-muted)", fontWeight: "600" }}>KNOWLEDGE & DRIVES</div>
                <div style={{ fontSize: "20px", fontWeight: "800", color: "var(--accent-indigo)", marginTop: "2px" }}>{data.docs.length} Docs</div>
                <div style={{ fontSize: "11px", color: "var(--text-subtle)", marginTop: "4px" }}>{data.drives.length} Active Drives</div>
              </div>
            </>
          )}
        </section>

        {toast && (
          <div style={{ background: "rgba(14, 165, 233, 0.14)", border: "1px solid rgba(14, 165, 233, 0.45)", color: "var(--text-main)", padding: "10px 16px", borderRadius: "8px", marginBottom: "16px", fontSize: "13.5px", fontWeight: "600" }}>
            {toast}
          </div>
        )}

        {/* CLEAN SEGMENTED PILL NAVIGATION */}
        <nav style={{ display: "flex", gap: "6px", marginBottom: "22px", flexWrap: "wrap", background: "var(--bg-pill-bar)", padding: "6px", borderRadius: "999px", border: "1px solid var(--border-hairline)", width: "fit-content", maxWidth: "100%" }}>
          {[
            { id: "ai", label: "AI Helpdesk & Circulars" },
            { id: "od", label: "OD Workflow & QR Pass" },
            { id: "portfolio", label: isStaff ? "Student Portfolios" : "My Portfolio" },
            { id: "placement", label: "Placement & Career" },
            { id: "rbac", label: role === "admin" ? "Permissions & Accounts" : "My Permissions" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`ct-nav-pill ${tab === t.id ? "ct-nav-pill-active" : ""}`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {/* MODULE 1: AI HELPDESK & CIRCULAR/SYLLABUS UPLOADS */}
        {tab === "ai" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "20px" }}>
            <div className="ct-surface" style={{ padding: "22px" }}>
              <h3 style={{ margin: "0 0 14px", fontSize: "16px", fontWeight: "700" }}>Department AI Assistant</h3>
              <div style={{ height: "280px", overflowY: "auto", background: "var(--bg-subcard)", padding: "14px", borderRadius: "10px", marginBottom: "12px", border: "1px solid var(--border-sub)" }}>
                {chatHistory.map((m, idx) => (
                  <div key={idx} style={{ marginBottom: "10px", textAlign: m.sender === "user" ? "right" : "left" }}>
                    <span style={{
                      display: "inline-block",
                      maxWidth: "85%",
                      padding: "9px 13px",
                      borderRadius: m.sender === "user" ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
                      fontSize: "13.5px",
                      lineHeight: "1.45",
                      background: m.sender === "user" ? "linear-gradient(135deg, #0284c7, #4f46e5)" : "var(--bg-bot-msg)",
                      color: m.sender === "user" ? "#ffffff" : "var(--text-main)",
                      border: m.sender === "user" ? "none" : "1px solid var(--border-hairline)",
                      whiteSpace: "pre-wrap",
                    }}>
                      {m.text}
                    </span>
                  </div>
                ))}
              </div>
              <form onSubmit={handleAskAI} style={{ display: "flex", gap: "8px" }}>
                <input
                  className="ct-input"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask syllabus units or circular details..."
                  style={{ flex: 1 }}
                />
                <button type="submit" disabled={askingAI} className="ct-btn ct-btn-primary" style={{ padding: "9px 18px" }}>
                  {askingAI ? "..." : "Ask"}
                </button>
              </form>
            </div>

            <div className="ct-surface" style={{ padding: "22px" }}>
              <h3 style={{ margin: "0 0 14px", fontSize: "16px", fontWeight: "700" }}>Circulars & Syllabus Knowledge Base</h3>
              {can("ai:upload_doc") && (
                <div className="ct-subcard" style={{ marginBottom: "16px", display: "flex", flexDirection: "column", gap: "9px", padding: "14px" }}>
                  <input className="ct-input" placeholder="Circular / Syllabus Title" value={docForm.title} onChange={(e) => setDocForm({ ...docForm, title: e.target.value })} />
                  <select className="ct-input" value={docForm.category} onChange={(e) => setDocForm({ ...docForm, category: e.target.value })}>
                    <option>Syllabus</option>
                    <option>Circular</option>
                    <option>Policy</option>
                    <option>Exam Timetable</option>
                  </select>
                  <textarea rows={2} className="ct-input" placeholder="Circular / Syllabus text (indexed for AI chatbot)..." value={docForm.content} onChange={(e) => setDocForm({ ...docForm, content: e.target.value })} />
                  <input type="file" accept=".pdf,.png,.jpg,.jpeg,.doc,.docx" onChange={(e) => setDocFile(e.target.files?.[0] || null)} style={{ fontSize: "12.5px", color: "var(--text-muted)" }} />
                  <button
                    className="ct-btn ct-btn-emerald"
                    onClick={async () => {
                      const fd = new FormData();
                      fd.append("title", docForm.title);
                      fd.append("category", docForm.category);
                      fd.append("content", docForm.content);
                      if (docFile) fd.append("file", docFile);
                      const res = await apiUpload("/api/ai/docs/upload", fd);
                      if (res) {
                        setDocForm({ title: "", category: "Syllabus", content: "" });
                        setDocFile(null);
                      }
                    }}
                    style={{ padding: "9px" }}
                  >
                    + Upload & Index Document
                  </button>
                </div>
              )}
              {data.docs.map((d) => (
                <div key={d.id} className="ct-subcard" style={{ padding: "12px 14px", marginBottom: "8px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: "10px" }}>
                    <div>
                      <strong style={{ fontSize: "14px" }}>{d.title}</strong>{" "}
                      <span style={{ fontSize: "11.5px", color: "var(--accent-cyan)", background: "rgba(14, 165, 233, 0.12)", padding: "2px 7px", borderRadius: "99px" }}>{d.category}</span>
                      <p style={{ margin: "5px 0 0", fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.4" }}>{d.content}</p>
                      {d.file_data && (
                        <div style={{ marginTop: "6px" }}>
                          <a href={d.file_data} download={d.file_name || "document"} style={{ color: "var(--accent-cyan)", fontSize: "12.5px", textDecoration: "none", fontWeight: "600" }}>
                            ↓ Download Attachment ({d.file_name})
                          </a>
                        </div>
                      )}
                    </div>
                    {can("ai:upload_doc") && (
                      <button className="ct-btn ct-btn-danger" onClick={() => apiDelete(`/api/ai/docs/${d.id}`)} style={{ padding: "4px 10px", fontSize: "12px" }}>
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MODULE 2: STAFF ACADEMICS REGISTER + PSGCAS OD WORKFLOW & SCANNABLE QR PASS */}
        {tab === "od" && (
          <div className="ct-surface" style={{ padding: "22px" }}>
            <h3 style={{ margin: "0 0 16px", fontSize: "16px", fontWeight: "700" }}>PSGCAS On-Duty (OD) Workflow, Attendance Gate & QR Pass</h3>

            {can("academics:update") && (
              <div className="ct-subcard" style={{ padding: "16px", marginBottom: "20px" }}>
                <h4 style={{ margin: "0 0 12px", fontSize: "14px", color: "var(--accent-cyan)" }}>Student Attendance & Academic Register (Min 75% Att. for OD)</h4>
                {data.users
                  .filter((u) => u.role === "student")
                  .map((stu) => {
                    const att = Number(stu.attendance_percent ?? 0);
                    const cgpa = Number(stu.cgpa ?? 0);
                    const backlogs = Number(stu.active_backlogs ?? 0);
                    return (
                      <div key={stu.id} className="ct-num" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid var(--border-hairline)", flexWrap: "wrap", gap: "10px" }}>
                        <div style={{ fontSize: "13.5px" }}>
                          <strong>{stu.name}</strong> ({stu.register_number}) —{" "}
                          <span style={{ color: att >= 75 ? "#10b981" : "#ef4444", fontWeight: "700" }}>Att: {att.toFixed(1)}%</span>{" "}
                          | <span style={{ color: "var(--accent-cyan)", fontWeight: "700" }}>CGPA: {cgpa.toFixed(2)}</span>{" "}
                          | <span>Backlogs: {backlogs}</span>
                        </div>

                        <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                          <button
                            className="ct-btn"
                            onClick={() => apiPatch(`/api/users/${stu.id}/academics`, { attendance_percent: att - 1 })}
                            style={{ padding: "5px 9px", background: "var(--bg-bot-msg)", color: "var(--text-main)" }}
                          >
                            -1%
                          </button>
                          <button
                            className="ct-btn ct-btn-emerald"
                            onClick={() => apiPatch(`/api/users/${stu.id}/academics`, { attendance_percent: att + 1 })}
                            style={{ padding: "5px 9px" }}
                          >
                            +1%
                          </button>
                          <label style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                            Att%:
                            <input
                              type="number"
                              step="0.5"
                              min="0"
                              max="100"
                              className="ct-input"
                              key={`att-${stu.id}-${att}`}
                              defaultValue={att}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") apiPatch(`/api/users/${stu.id}/academics`, { attendance_percent: parseFloat(e.target.value) });
                              }}
                              onBlur={(e) => {
                                const val = parseFloat(e.target.value);
                                if (!Number.isNaN(val) && val !== att) apiPatch(`/api/users/${stu.id}/academics`, { attendance_percent: val });
                              }}
                              style={{ width: "68px", marginLeft: "4px", padding: "4px 6px" }}
                            />
                          </label>
                          <label style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                            CGPA:
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              max="10"
                              className="ct-input"
                              key={`cgpa-${stu.id}-${cgpa}`}
                              defaultValue={cgpa}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") apiPatch(`/api/users/${stu.id}/academics`, { cgpa: parseFloat(e.target.value) });
                              }}
                              onBlur={(e) => {
                                const val = parseFloat(e.target.value);
                                if (!Number.isNaN(val) && val !== cgpa) apiPatch(`/api/users/${stu.id}/academics`, { cgpa: val });
                              }}
                              style={{ width: "68px", marginLeft: "4px", padding: "4px 6px" }}
                            />
                          </label>
                          <label style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                            Backlogs:
                            <input
                              type="number"
                              step="1"
                              min="0"
                              className="ct-input"
                              key={`bl-${stu.id}-${backlogs}`}
                              defaultValue={backlogs}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") apiPatch(`/api/users/${stu.id}/academics`, { active_backlogs: parseInt(e.target.value, 10) });
                              }}
                              onBlur={(e) => {
                                const val = parseInt(e.target.value, 10);
                                if (!Number.isNaN(val) && val !== backlogs) apiPatch(`/api/users/${stu.id}/academics`, { active_backlogs: val });
                              }}
                              style={{ width: "56px", marginLeft: "4px", padding: "4px 6px" }}
                            />
                          </label>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}

            {can("od:apply") && (
              <div className="ct-subcard" style={{ padding: "16px", marginBottom: "20px" }}>
                <h4 style={{ margin: "0 0 12px", fontSize: "14px", color: "var(--accent-cyan)" }}>Create OD Application from PSGCAS Template</h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "10px", marginBottom: "10px" }}>
                  <select className="ct-input" value={odForm.template_type} onChange={(e) => applyTemplateToForm(e.target.value)}>
                    {(data.od_templates || []).map((t) => (
                      <option key={t.id} value={t.title}>{t.title}</option>
                    ))}
                  </select>
                  <input
                    className="ct-input"
                    placeholder="Event / Symposium / Company Name"
                    value={odForm.event_name}
                    onChange={(e) => applyTemplateToForm(odForm.template_type, e.target.value, odForm.event_date)}
                  />
                  <input
                    type="date"
                    className="ct-input"
                    value={odForm.event_date}
                    onChange={(e) => applyTemplateToForm(odForm.template_type, odForm.event_name, e.target.value)}
                  />
                </div>

                <textarea
                  rows={7}
                  className="ct-input"
                  placeholder="Select a template above or enter event details to auto-fill formal PSGCAS OD letter..."
                  value={odForm.letter_body}
                  onChange={(e) => setOdForm({ ...odForm, letter_body: e.target.value })}
                  style={{ width: "100%", fontFamily: "inherit", marginBottom: "10px", lineHeight: "1.45" }}
                />

                {(() => {
                  const blocked = role === "student" && studentAtt < 75;
                  return (
                    <div>
                      {blocked && (
                        <div style={{ background: "rgba(239, 68, 68, 0.14)", border: "1px solid rgba(239, 68, 68, 0.4)", color: "#ef4444", padding: "10px 12px", borderRadius: "8px", marginBottom: "10px", fontSize: "13px", fontWeight: "600" }}>
                          OD Restricted: Your attendance is {studentAtt.toFixed(1)}% (minimum 75.0% required). Contact your Class Advisor or HOD.
                        </div>
                      )}
                      <button
                        disabled={blocked}
                        className="ct-btn ct-btn-primary"
                        onClick={async () => {
                          const res = await apiPost("/api/od", {
                            ...odForm,
                            attendance_percent: studentAtt,
                          });
                          if (res) {
                            setOdForm({ template_type: "Technical Symposium / Hackathon", event_name: "", event_date: "", letter_body: "" });
                          }
                        }}
                        style={{ padding: "10px 18px" }}
                      >
                        {blocked ? `OD Locked (${studentAtt.toFixed(1)}% < 75%)` : `Submit OD Request (${studentAtt.toFixed(1)}% Att.)`}
                      </button>
                    </div>
                  );
                })()}
              </div>
            )}

            {data.ods.length === 0 && <p style={{ color: "var(--text-subtle)", fontSize: "13.5px" }}>No OD requests recorded.</p>}

            {data.ods.map((od) => (
              <div key={od.id} className="ct-subcard" style={{ padding: "14px 16px", marginBottom: "10px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
                  <div>
                    <strong style={{ fontSize: "14.5px" }}>{od.event_name}</strong> — <span style={{ color: "var(--text-secondary)" }}>{od.student_name}</span>{" "}
                    <span className="ct-num" style={{ color: "var(--text-muted)", fontSize: "13px" }}>({od.event_date})</span>
                    <div style={{ fontSize: "12px", color: "var(--text-subtle)", marginTop: "2px" }}>Template: {od.template_type || "Standard OD"}</div>
                    <div className="ct-num" style={{ fontSize: "12.5px", color: od.status === "APPROVED" ? "#10b981" : "var(--accent-cyan)", fontWeight: "600", marginTop: "3px" }}>
                      Status: {od.status} {od.qr_code_hash && `• Signed Pass ID: ${od.qr_code_hash}`}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    {od.status === "PENDING_ADVISOR" && can("od:approve_stage1") && (
                      <button className="ct-btn" onClick={() => apiPost(`/api/od/${od.id}/stage1`)} style={{ padding: "7px 13px", background: "#f59e0b", color: "#0f172a" }}>
                        Stage-1 Advisor Approve
                      </button>
                    )}
                    {od.status === "PENDING_HOD" && can("od:approve_stage2") && (
                      <button className="ct-btn ct-btn-emerald" onClick={() => apiPost(`/api/od/${od.id}/stage2`)} style={{ padding: "7px 13px" }}>
                        Stage-2 HOD Approve & Issue QR
                      </button>
                    )}
                    {od.status === "APPROVED" && (
                      <button className="ct-btn ct-btn-primary" onClick={() => handleViewOfficialPass(od.id)} style={{ padding: "7px 13px" }}>
                        View / Print Official QR Pass
                      </button>
                    )}
                    {(role === "hod" || role === "admin" || (od.student_id === profile.id && od.status !== "APPROVED")) && (
                      <button className="ct-btn ct-btn-danger" onClick={() => apiDelete(`/api/od/${od.id}`)} style={{ padding: "7px 12px" }}>
                        Delete
                      </button>
                    )}
                  </div>
                </div>
                {od.letter_body && (
                  <details style={{ marginTop: "8px", fontSize: "13px", color: "var(--text-secondary)" }}>
                    <summary style={{ cursor: "pointer", color: "var(--text-muted)" }}>View Submitted Application Letter</summary>
                    <pre style={{ whiteSpace: "pre-wrap", background: "var(--bg-input)", padding: "12px", borderRadius: "6px", marginTop: "6px", fontFamily: "inherit", border: "1px solid var(--border-hairline)" }}>
                      {od.letter_body}
                    </pre>
                  </details>
                )}
              </div>
            ))}

            {/* OFFICIAL ISSUED OD PASS MODAL WITH SCANNABLE QR CODE */}
            {issuedPass && (
              <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", zIndex: 50 }}>
                <div style={{ background: "#ffffff", color: "#0f172a", padding: "28px", borderRadius: "12px", maxWidth: "640px", width: "100%", boxShadow: "0 24px 60px rgba(0,0,0,0.5)" }}>
                  <div style={{ borderBottom: "2px solid #0f172a", paddingBottom: "12px", marginBottom: "16px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                    <div>
                      <h2 style={{ margin: 0, fontSize: "18px", fontWeight: "800" }}>{issuedPass.institution}</h2>
                      <div style={{ fontSize: "14px", fontWeight: "600", color: "#334155" }}>{issuedPass.department} (Est. 2015)</div>
                      <div style={{ fontSize: "12px", color: "#0284c7", fontWeight: "bold", marginTop: "4px" }}>OFFICIAL ON-DUTY (OD) PASS</div>
                      <div className="ct-num" style={{ fontSize: "11px", color: "#475569", marginTop: "4px" }}>ID: <strong>{issuedPass.pass_number}</strong></div>
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <img
                        alt="QR Verification Code"
                        width={96}
                        height={96}
                        src={qrVerifyUrl}
                        style={{ border: "2px solid #10b981", boxShadow: "0 0 14px rgba(16, 185, 129, 0.3)", borderRadius: "8px", padding: "4px", background: "#fff" }}
                      />
                      <div style={{ fontSize: "10px", color: "#475569", marginTop: "3px", fontWeight: "600" }}>Scan to Verify</div>
                    </div>
                  </div>

                  <div className="ct-num" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", fontSize: "13px", marginBottom: "14px", background: "#f8fafc", padding: "10px 12px", borderRadius: "8px" }}>
                    <div><strong>Student:</strong> {issuedPass.student_name} {issuedPass.register_number ? `(${issuedPass.register_number})` : ""}</div>
                    <div><strong>Event Date:</strong> {issuedPass.event_date}</div>
                    <div><strong>Event:</strong> {issuedPass.event_name}</div>
                    <div><strong>Status:</strong> <span style={{ color: "#059669", fontWeight: "bold" }}>{issuedPass.status}</span></div>
                  </div>

                  <pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: "13px", lineHeight: "1.5", background: "#f8fafc", padding: "12px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                    {issuedPass.letter_body}
                  </pre>

                  <div className="ct-num" style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#475569", marginTop: "14px", paddingTop: "10px", borderTop: "1px dashed #94a3b8" }}>
                    <span>Advisor Endorsed: {issuedPass.advisor_approved_at}</span>
                    <span>HOD Approved: {issuedPass.hod_approved_at}</span>
                  </div>

                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "18px" }}>
                    <button className="ct-btn ct-btn-primary" onClick={() => window.print()} style={{ padding: "8px 16px" }}>
                      Print / Save PDF
                    </button>
                    <button className="ct-btn" onClick={() => setIssuedPass(null)} style={{ padding: "8px 16px", background: "#334155", color: "#fff" }}>
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* MODULE 3: DIGITAL PORTFOLIO */}
        {tab === "portfolio" && (
          <div className="ct-surface" style={{ padding: "22px" }}>
            <h3 style={{ margin: "0 0 6px", fontSize: "16px", fontWeight: "700" }}>
              {isStaff ? "Student Portfolios & Verification" : "My Private Digital Portfolio"}
            </h3>
            <p style={{ fontSize: "13px", color: "var(--text-muted)", margin: "0 0 18px" }}>
              {isStaff
                ? "Viewing certifications, projects, and proofs submitted across department students."
                : "Private student workspace: Visible only to you and authorized department faculty."}
            </p>

            {can("portfolio:submit") && (
              <div className="ct-subcard" style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap", alignItems: "center", padding: "14px" }}>
                <input className="ct-input" placeholder="Title (e.g. AWS Cloud Cert)" value={achForm.title} onChange={(e) => setAchForm({ ...achForm, title: e.target.value })} />
                <select className="ct-input" value={achForm.category} onChange={(e) => setAchForm({ ...achForm, category: e.target.value })}>
                  <option>Certification</option>
                  <option>Hackathon</option>
                  <option>Event Photo / Media</option>
                  <option>Project</option>
                </select>
                <input className="ct-input" placeholder="Skills (Python, React)" value={achForm.skills} onChange={(e) => setAchForm({ ...achForm, skills: e.target.value })} />
                <input className="ct-input" placeholder="External Link (Optional)" value={achForm.proof_url} onChange={(e) => setAchForm({ ...achForm, proof_url: e.target.value })} />
                <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={(e) => setAchFile(e.target.files?.[0] || null)} style={{ fontSize: "12.5px", color: "var(--text-muted)" }} />
                <button
                  className="ct-btn ct-btn-primary"
                  onClick={async () => {
                    const fd = new FormData();
                    fd.append("title", achForm.title);
                    fd.append("category", achForm.category);
                    fd.append("skills", achForm.skills);
                    fd.append("proof_url", achForm.proof_url);
                    if (achFile) fd.append("file", achFile);
                    const res = await apiUpload("/api/achievements/upload", fd);
                    if (res) {
                      setAchForm({ title: "", category: "Certification", skills: "", proof_url: "" });
                      setAchFile(null);
                    }
                  }}
                  style={{ padding: "9px 16px" }}
                >
                  + Upload to Portfolio
                </button>
              </div>
            )}

            {data.achievements.length === 0 && <p style={{ color: "var(--text-subtle)", fontSize: "13.5px" }}>No portfolio items found.</p>}

            {data.achievements.map((a) => (
              <div key={a.id} className="ct-subcard" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", marginBottom: "10px", flexWrap: "wrap", gap: "10px" }}>
                <div>
                  <strong style={{ fontSize: "14px" }}>{a.title}</strong>{" "}
                  <span style={{ fontSize: "11.5px", color: "var(--accent-indigo)", background: "rgba(99, 102, 241, 0.12)", padding: "2px 8px", borderRadius: "99px" }}>{a.category}</span>{" "}
                  <span style={{ color: "var(--text-muted)", fontSize: "13px" }}>• {a.student_name} | Skills: {a.skills}</span>
                  <div style={{ display: "flex", gap: "14px", marginTop: "5px" }}>
                    {a.proof_url && (
                      <a href={a.proof_url} target="_blank" rel="noreferrer" style={{ color: "var(--accent-cyan)", fontSize: "12.5px", textDecoration: "none", fontWeight: "600" }}>
                        ↗ External Proof Link
                      </a>
                    )}
                    {a.file_data && (
                      <a href={a.file_data} download={a.file_name || "certificate"} style={{ color: "#10b981", fontSize: "12.5px", textDecoration: "none", fontWeight: "600" }}>
                        ↓ Download Certificate ({a.file_name})
                      </a>
                    )}
                  </div>
                  <div style={{ fontSize: "12px", color: a.verified ? "#10b981" : "#f59e0b", fontWeight: "600", marginTop: "4px" }}>
                    {a.verified ? "✓ Verified by Faculty" : "● Pending Verification"}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  {!a.verified && can("portfolio:verify") && (
                    <button className="ct-btn ct-btn-emerald" onClick={() => apiPost(`/api/achievements/${a.id}/verify`)} style={{ padding: "6px 12px" }}>
                      Verify
                    </button>
                  )}
                  {(a.student_id === profile.id || role === "hod" || role === "admin") && (
                    <button className="ct-btn ct-btn-danger" onClick={() => apiDelete(`/api/achievements/${a.id}`)} style={{ padding: "6px 12px" }}>
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* MODULE 4: DIRECT STUDENT PLACEMENT PRACTICE, CAREER GUIDANCE & DRIVES */}
        {tab === "placement" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div className="ct-surface" style={{ padding: "22px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "15px" }}>
                <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "700" }}>Self-Paced Aptitude & HR Practice Engine</h3>
                {can("placement:generate_questions") && (
                  <button
                    disabled={generating}
                    className="ct-btn ct-btn-emerald"
                    onClick={handleGenerateQuestions}
                    style={{ padding: "8px 14px" }}
                  >
                    {generating ? "Generating..." : `+ Generate 5 Fresh ${practiceCat} Questions`}
                  </button>
                )}
              </div>
              <div style={{ display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap" }}>
                {["General Aptitude", "Technical Aptitude", "HR"].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setPracticeCat(cat)}
                    className={`ct-nav-pill ${practiceCat === cat ? "ct-nav-pill-active" : ""}`}
                    style={{ border: "1px solid var(--border-hairline)" }}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {can("placement:add_question") && (
                <div className="ct-subcard" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "8px", marginBottom: "16px", padding: "12px" }}>
                  <select className="ct-input" value={qForm.category} onChange={(e) => setQForm({ ...qForm, category: e.target.value })}>
                    <option>General Aptitude</option>
                    <option>Technical Aptitude</option>
                    <option>HR</option>
                  </select>
                  <input className="ct-input" placeholder="Question text" value={qForm.question} onChange={(e) => setQForm({ ...qForm, question: e.target.value })} />
                  <input className="ct-input" placeholder="Option A" value={qForm.option_a} onChange={(e) => setQForm({ ...qForm, option_a: e.target.value })} />
                  <input className="ct-input" placeholder="Option B" value={qForm.option_b} onChange={(e) => setQForm({ ...qForm, option_b: e.target.value })} />
                  <input className="ct-input" placeholder="Option C" value={qForm.option_c} onChange={(e) => setQForm({ ...qForm, option_c: e.target.value })} />
                  <input className="ct-input" placeholder="Option D" value={qForm.option_d} onChange={(e) => setQForm({ ...qForm, option_d: e.target.value })} />
                  <select className="ct-input" value={qForm.correct_option} onChange={(e) => setQForm({ ...qForm, correct_option: e.target.value })}>
                    <option value="A">Correct: A</option>
                    <option value="B">Correct: B</option>
                    <option value="C">Correct: C</option>
                    <option value="D">Correct: D</option>
                  </select>
                  <button className="ct-btn ct-btn-emerald" onClick={() => apiPost("/api/questions", qForm)} style={{ padding: "8px" }}>+ Add Question</button>
                </div>
              )}

              {filteredQuestions.map((q) => {
                const chosen = selectedAnswers[q.id];
                return (
                  <div key={q.id} className="ct-subcard" style={{ padding: "14px", marginBottom: "10px" }}>
                    <p style={{ margin: "0 0 10px", fontWeight: "600", fontSize: "14px" }}>{q.question}</p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "8px" }}>
                      {["A", "B", "C", "D"].map((opt) => {
                        const text = q[`option_${opt.toLowerCase()}`];
                        const isCorrect = opt === q.correct_option;
                        let bg = "var(--bg-input)";
                        let border = "1px solid var(--border-hairline)";
                        if (chosen === opt) {
                          bg = isCorrect ? "rgba(16, 185, 129, 0.2)" : "rgba(239, 68, 68, 0.2)";
                          border = isCorrect ? "1px solid #10b981" : "1px solid #ef4444";
                        }
                        return (
                          <button
                            key={opt}
                            onClick={() => setSelectedAnswers({ ...selectedAnswers, [q.id]: opt })}
                            style={{ textAlign: "left", padding: "9px 12px", background: bg, color: "var(--text-main)", border, borderRadius: "8px", cursor: "pointer", fontSize: "13px" }}
                          >
                            <strong style={{ color: "var(--accent-cyan)" }}>{opt}.</strong> {text}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {can("placement:guidance") && (
              <div className="ct-surface" style={{ padding: "22px" }}>
                <h3 style={{ margin: "0 0 14px", fontSize: "16px", fontWeight: "700" }}>Career Guidance Recommendation Engine</h3>
                <form onSubmit={handleCareerGuidance} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "10px", marginBottom: "15px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", marginBottom: "4px" }}>Current CGPA</label>
                    <input type="number" step="0.01" className="ct-input" value={guidanceInput.cgpa} onChange={(e) => setGuidanceInput({ ...guidanceInput, cgpa: parseFloat(e.target.value) })} style={{ width: "100%" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", marginBottom: "4px" }}>Technical Skills</label>
                    <input className="ct-input" value={guidanceInput.skills} onChange={(e) => setGuidanceInput({ ...guidanceInput, skills: e.target.value })} style={{ width: "100%" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", marginBottom: "4px" }}>Primary Interest Domain</label>
                    <input className="ct-input" value={guidanceInput.interest_area} onChange={(e) => setGuidanceInput({ ...guidanceInput, interest_area: e.target.value })} style={{ width: "100%" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", marginBottom: "4px" }}>Practice Test Score (%)</label>
                    <input type="number" className="ct-input" value={guidanceInput.practice_score_percent} onChange={(e) => setGuidanceInput({ ...guidanceInput, practice_score_percent: parseFloat(e.target.value) })} style={{ width: "100%" }} />
                  </div>
                  <button type="submit" className="ct-btn ct-btn-primary" style={{ alignSelf: "end", padding: "10px 16px" }}>Analyze Career Path</button>
                </form>
                {guidanceResult && (
                  <div className="ct-subcard" style={{ padding: "14px 16px", borderLeft: "4px solid #10b981", lineHeight: "1.6", fontSize: "13.5px" }}>
                    <div><strong>Best-Fit Role:</strong> <span style={{ color: "var(--accent-cyan)", fontWeight: "700" }}>{guidanceResult.recommended_role}</span></div>
                    <div><strong>Target Readiness Tier:</strong> {guidanceResult.readiness_tier}</div>
                    <div><strong>Recommended Action Plan:</strong> {guidanceResult.action_plan}</div>
                  </div>
                )}
              </div>
            )}

            <div className="ct-surface" style={{ padding: "22px" }}>
              <h3 style={{ margin: "0 0 14px", fontSize: "16px", fontWeight: "700" }}>Campus Recruitment Drives</h3>
              {can("placement:create_drive") && (
                <div style={{ display: "flex", gap: "8px", marginBottom: "15px", flexWrap: "wrap" }}>
                  <input className="ct-input" placeholder="Company" value={driveForm.company_name} onChange={(e) => setDriveForm({ ...driveForm, company_name: e.target.value })} />
                  <input className="ct-input" placeholder="Role" value={driveForm.role_title} onChange={(e) => setDriveForm({ ...driveForm, role_title: e.target.value })} />
                  <input className="ct-input" placeholder="Package" value={driveForm.package_lpa} onChange={(e) => setDriveForm({ ...driveForm, package_lpa: e.target.value })} />
                  <input type="number" step="0.1" className="ct-input" placeholder="Min CGPA" value={driveForm.min_cgpa} onChange={(e) => setDriveForm({ ...driveForm, min_cgpa: parseFloat(e.target.value) })} style={{ width: "100px" }} />
                  <button className="ct-btn ct-btn-emerald" onClick={() => apiPost("/api/drives", driveForm)} style={{ padding: "9px 16px" }}>+ Publish Drive</button>
                </div>
              )}
              {data.drives.map((d) => {
                const applied = data.applications.some((app) => app.drive_id === d.id && app.student_id === profile.id);
                return (
                  <div key={d.id} className="ct-subcard" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", marginBottom: "10px", flexWrap: "wrap", gap: "10px" }}>
                    <div>
                      <strong style={{ fontSize: "14.5px" }}>{d.company_name}</strong> — <span style={{ color: "var(--text-secondary)" }}>{d.role_title}</span>{" "}
                      <span className="ct-num" style={{ color: "#10b981", fontWeight: "700", fontSize: "13px" }}>({d.package_lpa})</span>
                      <div className="ct-num" style={{ fontSize: "12.5px", color: "var(--text-muted)", marginTop: "3px" }}>Min CGPA: {d.min_cgpa} • Max Backlogs: {d.max_backlogs}</div>
                    </div>
                    {can("placement:apply") && (
                      <button
                        className={`ct-btn ${applied ? "" : "ct-btn-primary"}`}
                        disabled={applied}
                        onClick={() => apiPost("/api/drives/apply", { drive_id: d.id })}
                        style={{ padding: "8px 16px", background: applied ? "var(--bg-bot-msg)" : undefined, color: applied ? "var(--text-muted)" : undefined }}
                      >
                        {applied ? "✓ Applied" : "Apply Now"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* MODULE 5: ACTIVE ROLE PERMISSIONS & ADMIN ACCOUNT MANAGEMENT */}
        {tab === "rbac" && (
          <div className="ct-surface" style={{ padding: "22px" }}>
            <h3 style={{ margin: "0 0 6px", fontSize: "16px", fontWeight: "700" }}>Active Session Permissions ({role.toUpperCase()})</h3>
            <p style={{ fontSize: "13px", color: "var(--text-muted)", margin: "0 0 14px" }}>
              Cryptographically bound to your authenticated session token.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {(data.permissions || []).map((perm) => (
                <span key={perm} style={{ padding: "5px 11px", background: "var(--bg-subcard)", border: "1px solid rgba(14, 165, 233, 0.35)", color: "var(--accent-cyan)", borderRadius: "999px", fontSize: "12px", fontWeight: "600" }}>
                  {perm}
                </span>
              ))}
            </div>

            {can("users:manage") && (
              <div style={{ marginTop: "24px", paddingTop: "18px", borderTop: "1px solid var(--border-hairline)" }}>
                <h4 style={{ margin: "0 0 12px", fontSize: "14.5px", color: "var(--accent-cyan)" }}>Admin Account Management (Add / Remove Users)</h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "8px", marginBottom: "14px" }}>
                  <input className="ct-input" placeholder="Full Name" value={userForm.name} onChange={(e) => setUserForm({ ...userForm, name: e.target.value })} />
                  <input className="ct-input" placeholder="Register No / Staff ID" value={userForm.register_number} onChange={(e) => setUserForm({ ...userForm, register_number: e.target.value })} />
                  <input className="ct-input" placeholder="Email" value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} />
                  <input type="password" className="ct-input" placeholder="Initial Password" value={userForm.initial_password} onChange={(e) => setUserForm({ ...userForm, initial_password: e.target.value })} />
                  <select className="ct-input" value={userForm.role} onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}>
                    <option value="student">Student</option>
                    <option value="advisor">Class Advisor</option>
                    <option value="hod">HOD</option>
                    <option value="admin">Admin</option>
                  </select>
                  <input type="number" step="0.01" className="ct-input" placeholder="CGPA" value={userForm.cgpa} onChange={(e) => setUserForm({ ...userForm, cgpa: parseFloat(e.target.value) })} />
                  <input type="number" step="0.1" className="ct-input" placeholder="Attendance %" value={userForm.attendance_percent} onChange={(e) => setUserForm({ ...userForm, attendance_percent: parseFloat(e.target.value) })} />
                  <button
                    className="ct-btn ct-btn-emerald"
                    onClick={async () => {
                      const payload = {
                        ...userForm,
                        initial_password: userForm.initial_password.trim() || "ctsphere123",
                      };
                      const res = await apiPost("/api/users", payload);
                      if (res) {
                        setUserForm({
                          name: "",
                          register_number: "",
                          email: "",
                          initial_password: "",
                          role: "student",
                          cgpa: 8.0,
                          attendance_percent: 85.0,
                          active_backlogs: 0,
                        });
                      }
                    }}
                    style={{ padding: "9px" }}
                  >
                    + Create User
                  </button>
                </div>

                {data.users.map((u) => (
                  <div key={u.id} className="ct-subcard ct-num" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", marginBottom: "8px", flexWrap: "wrap", gap: "8px" }}>
                    <div style={{ fontSize: "13.5px" }}>
                      <strong>{u.name}</strong> ({u.register_number}) — <span style={{ color: "var(--accent-cyan)", fontWeight: "700" }}>{u.role.toUpperCase()}</span>{" "}
                      <span style={{ color: "var(--text-muted)" }}>| {u.email}</span>
                    </div>
                    {u.id !== profile.id && (
                      <button className="ct-btn ct-btn-danger" onClick={() => apiDelete(`/api/users/${u.id}`)} style={{ padding: "5px 11px", fontSize: "12px" }}>
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}