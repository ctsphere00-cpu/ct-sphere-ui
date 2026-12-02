import React, { useState, useEffect } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function App() {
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
  const [chatHistory, setChatHistory] = useState([
    { sender: "bot", text: "Welcome to CT Sphere AI Helpdesk (PSGCAS). Ask about syllabus units or department circulars." },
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
    role: "student",
    cgpa: 8.0,
    attendance_percent: 85.0,
    active_backlogs: 0,
  });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  // Handle Public QR Verification Lookup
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

  // --- PUBLIC QR VERIFICATION SCREEN (NO LOGIN REQUIRED) ---
  if (verifyParam) {
    return (
      <div style={{ fontFamily: "system-ui, sans-serif", background: "#0f172a", color: "#f8fafc", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
        <div style={{ background: "#ffffff", color: "#0f172a", padding: "30px", borderRadius: "10px", maxWidth: "480px", width: "100%", boxShadow: "0 20px 40px rgba(0,0,0,0.45)" }}>
          <h2 style={{ margin: "0 0 4px", fontSize: "20px" }}>PSG College of Arts & Science (PSGCAS)</h2>
          <div style={{ fontSize: "13px", color: "#475569", marginBottom: "18px" }}>Department of Computer Technology • Official OD Pass Verification</div>

          {verifyLoading && <p>Verifying cryptographic signature...</p>}

          {verifyError && (
            <div style={{ background: "#fee2e2", color: "#991b1b", padding: "14px", borderRadius: "6px", border: "1px solid #ef4444", fontWeight: "600" }}>
              INVALID PASS: {verifyError}
            </div>
          )}

          {verifyData && (
            <div>
              <div style={{ background: verifyData.valid ? "#dcfce7" : "#fee2e2", color: verifyData.valid ? "#166534" : "#991b1b", padding: "12px", borderRadius: "6px", fontWeight: "bold", marginBottom: "16px", textAlign: "center" }}>
                {verifyData.valid ? "AUTHENTIC & HOD-APPROVED OD PASS" : "SIGNATURE MISMATCH — INVALID PASS"}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "14px", background: "#f8fafc", padding: "14px", borderRadius: "6px", border: "1px solid #e2e8f0" }}>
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
            onClick={() => {
              window.location.href = window.location.origin;
            }}
            style={{ marginTop: "20px", width: "100%", padding: "10px", background: "#0f172a", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer" }}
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
      notify(`Welcome, ${json.user.name}!`);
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
      <div style={{ fontFamily: "system-ui, sans-serif", background: "#0f172a", color: "#f8fafc", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
        <div style={{ background: "#1e293b", padding: "32px", borderRadius: "10px", width: "100%", maxWidth: "420px", border: "1px solid #334155" }}>
          <h1 style={{ margin: "0 0 6px", fontSize: "26px", color: "#38bdf8" }}>CT Sphere</h1>
          <p style={{ margin: "0 0 20px", fontSize: "13px", color: "#94a3b8" }}>
            Department of Computer Technology • PSG College of Arts & Science (PSGCAS)
          </p>

          {toast && (
            <div style={{ background: "#dc2626", padding: "10px 12px", borderRadius: "6px", marginBottom: "15px", fontSize: "13px", fontWeight: "600" }}>
              {toast}
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div>
              <label style={{ display: "block", fontSize: "13px", color: "#cbd5e1", marginBottom: "4px" }}>Register Number or Email</label>
              <input
                required
                placeholder="e.g. 711523205012 or FAC101"
                value={loginForm.identifier}
                onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })}
                style={{ width: "100%", boxSizing: "border-box", padding: "10px", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#fff" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "13px", color: "#cbd5e1", marginBottom: "4px" }}>Password</label>
              <input
                required
                type="password"
                placeholder="Enter password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                style={{ width: "100%", boxSizing: "border-box", padding: "10px", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#fff" }}
              />
            </div>
            <button
              type="submit"
              disabled={loginLoading}
              style={{ marginTop: "6px", padding: "11px", background: "#38bdf8", color: "#0f172a", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer" }}
            >
              {loginLoading ? "Signing In..." : "Sign In to Portal"}
            </button>
          </form>

          <div style={{ marginTop: "20px", paddingTop: "14px", borderTop: "1px solid #334155", fontSize: "12px", color: "#94a3b8" }}>
            <strong>Accounts (Password: <code>ctsphere123</code>):</strong>
            <div>Student: <code>711523205012</code> | Class Advisor: <code>FAC101</code></div>
            <div>HOD: <code>HOD301</code> | Admin: <code>ADM001</code></div>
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
    if (!question.trim()) return;
    const q = question;
    setQuestion("");
    setChatHistory((prev) => [...prev, { sender: "user", text: q }]);
    const res = await apiPost("/api/ai/ask", { question: q });
    if (res?.answer) setChatHistory((prev) => [...prev, { sender: "bot", text: res.answer }]);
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
    ? "[https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=](https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=)" +
      encodeURIComponent(window.location.origin + "/?verify=" + issuedPass.pass_number)
    : "";

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", background: "#0f172a", color: "#f8fafc", minHeight: "100vh", padding: "20px" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #334155", paddingBottom: "15px", marginBottom: "20px", flexWrap: "wrap", gap: "10px" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "24px", color: "#38bdf8" }}>CT Sphere — PSGCAS</h1>
          <small style={{ color: "#94a3b8" }}>
            Department of Computer Technology | Logged in as: <strong style={{ color: "#f8fafc" }}>{profile.name}</strong> ({profile.register_number})
            {role === "student" && (
              <span style={{ marginLeft: "10px", color: studentAtt >= 75 ? "#10b981" : "#ef4444", fontWeight: "bold" }}>
                • Attendance: {studentAtt.toFixed(1)}% {studentAtt < 75 ? "(Min 75% Required)" : ""} | CGPA: {profile.cgpa} | Backlogs: {profile.active_backlogs}
              </span>
            )}
          </small>
        </div>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <span style={{ padding: "6px 12px", borderRadius: "6px", background: "#1e293b", color: "#38bdf8", border: "1px solid #38bdf8", fontSize: "13px", fontWeight: "bold" }}>
            {role.toUpperCase()}
          </span>
          <button
            onClick={handleLogout}
            style={{ padding: "7px 14px", borderRadius: "6px", background: "#ef4444", color: "#fff", border: "none", fontWeight: "bold", cursor: "pointer" }}
          >
            Logout
          </button>
        </div>
      </header>

      {toast && <div style={{ background: "#0284c7", padding: "10px 16px", borderRadius: "6px", marginBottom: "15px", fontWeight: "bold" }}>{toast}</div>}

      <nav style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
        {[
          { id: "ai", label: "1. AI Helpdesk & Circulars" },
          { id: "od", label: "2. OD Workflow & QR Pass" },
          { id: "portfolio", label: isStaff ? "3. Student Portfolios (All)" : "3. My Private Portfolio" },
          { id: "placement", label: "4. Placement & Career Guidance" },
          { id: "rbac", label: role === "admin" ? "5. Permissions & Accounts" : "5. My Permissions" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              padding: "10px 16px",
              borderRadius: "6px",
              border: "none",
              cursor: "pointer",
              background: tab === t.id ? "#38bdf8" : "#1e293b",
              color: tab === t.id ? "#0f172a" : "#e2e8f0",
              fontWeight: "600",
            }}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {/* MODULE 1: AI HELPDESK & PRIVILEGE-CONTROLLED CIRCULAR/SYLLABUS UPLOADS */}
      {tab === "ai" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "20px" }}>
          <div style={{ background: "#1e293b", padding: "20px", borderRadius: "8px" }}>
            <h3>Department AI Chatbot</h3>
            <div style={{ height: "250px", overflowY: "auto", background: "#0f172a", padding: "12px", borderRadius: "6px", marginBottom: "12px" }}>
              {chatHistory.map((m, idx) => (
                <div key={idx} style={{ marginBottom: "10px", textAlign: m.sender === "user" ? "right" : "left" }}>
                  <span style={{ display: "inline-block", padding: "8px 12px", borderRadius: "8px", background: m.sender === "user" ? "#0284c7" : "#334155", whiteSpace: "pre-wrap" }}>
                    {m.text}
                  </span>
                </div>
              ))}
            </div>
            <form onSubmit={handleAskAI} style={{ display: "flex", gap: "8px" }}>
              <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask syllabus or circular query..." style={{ flex: 1, padding: "10px", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#fff" }} />
              <button type="submit" style={{ padding: "10px 16px", background: "#38bdf8", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer" }}>Ask</button>
            </form>
          </div>

          <div style={{ background: "#1e293b", padding: "20px", borderRadius: "8px" }}>
            <h3>Department Circulars & Syllabus Knowledge Base</h3>
            {can("ai:upload_doc") && (
              <div style={{ marginBottom: "16px", display: "flex", flexDirection: "column", gap: "8px", background: "#0f172a", padding: "12px", borderRadius: "6px" }}>
                <input placeholder="Circular / Syllabus Title" value={docForm.title} onChange={(e) => setDocForm({ ...docForm, title: e.target.value })} style={{ padding: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
                <select value={docForm.category} onChange={(e) => setDocForm({ ...docForm, category: e.target.value })} style={{ padding: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }}>
                  <option>Syllabus</option>
                  <option>Circular</option>
                  <option>Policy</option>
                  <option>Exam Timetable</option>
                </select>
                <textarea placeholder="Circular / Syllabus text (indexed for AI chatbot)..." value={docForm.content} onChange={(e) => setDocForm({ ...docForm, content: e.target.value })} style={{ padding: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
                <input type="file" accept=".pdf,.png,.jpg,.jpeg,.doc,.docx" onChange={(e) => setDocFile(e.target.files?.[0] || null)} style={{ fontSize: "13px", color: "#cbd5e1" }} />
                <button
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
                  style={{ padding: "8px", background: "#10b981", color: "#0f172a", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}
                >
                  + Upload & Index Document
                </button>
              </div>
            )}
            {data.docs.map((d) => (
              <div key={d.id} style={{ background: "#0f172a", padding: "10px", borderRadius: "6px", marginBottom: "8px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: "8px" }}>
                  <div>
                    <strong>{d.title}</strong> <span style={{ fontSize: "12px", color: "#38bdf8" }}>({d.category})</span>
                    <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#cbd5e1" }}>{d.content}</p>
                    {d.file_data && (
                      <div style={{ marginTop: "6px" }}>
                        <a href={d.file_data} download={d.file_name || "document"} style={{ color: "#38bdf8", fontSize: "13px" }}>
                          Download Attachment ({d.file_name})
                        </a>
                      </div>
                    )}
                  </div>
                  {can("ai:upload_doc") && (
                    <button
                      onClick={() => apiDelete(`/api/ai/docs/${d.id}`)}
                      style={{ padding: "4px 10px", background: "#ef4444", color: "#fff", border: "none", borderRadius: "4px", fontSize: "12px", cursor: "pointer" }}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 2: STAFF ATTENDANCE/CGPA REGISTER + PSGCAS OD WORKFLOW & SCANNABLE QR PASS */}
      {tab === "od" && (
        <div style={{ background: "#1e293b", padding: "20px", borderRadius: "8px" }}>
          <h3>PSGCAS On-Duty (OD) Workflow, Attendance Gate & Official QR Pass</h3>

          {/* ONE-CLICK STAFF ATTENDANCE, CGPA & BACKLOGS REGISTER */}
          {can("academics:update") && (
            <div style={{ background: "#0f172a", padding: "16px", borderRadius: "8px", marginBottom: "20px", border: "1px solid #334155" }}>
              <h4 style={{ margin: "0 0 12px", color: "#38bdf8" }}>Student Attendance & Academic Register (Min 75% Att. for OD)</h4>
              {data.users
                .filter((u) => u.role === "student")
                .map((stu) => {
                  const att = Number(stu.attendance_percent ?? 0);
                  const cgpa = Number(stu.cgpa ?? 0);
                  const backlogs = Number(stu.active_backlogs ?? 0);
                  return (
                    <div key={stu.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #1e293b", flexWrap: "wrap", gap: "10px" }}>
                      <div>
                        <strong>{stu.name}</strong> ({stu.register_number}) —{" "}
                        <span style={{ color: att >= 75 ? "#10b981" : "#ef4444", fontWeight: "bold" }}>
                          Att: {att.toFixed(1)}%
                        </span>{" "}
                        | <span style={{ color: "#38bdf8", fontWeight: "bold" }}>CGPA: {cgpa.toFixed(2)}</span>{" "}
                        | <span>Backlogs: {backlogs}</span>
                      </div>

                      <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                        <button
                          onClick={() => apiPatch(`/api/users/${stu.id}/academics`, { attendance_percent: att - 1 })}
                          style={{ padding: "5px 9px", background: "#334155", color: "#fff", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}
                        >
                          -1%
                        </button>
                        <button
                          onClick={() => apiPatch(`/api/users/${stu.id}/academics`, { attendance_percent: att + 1 })}
                          style={{ padding: "5px 9px", background: "#10b981", color: "#0f172a", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}
                        >
                          +1%
                        </button>
                        <label style={{ fontSize: "12px", color: "#94a3b8" }}>
                          Att%:
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            max="100"
                            key={`att-${stu.id}-${att}`}
                            defaultValue={att}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                apiPatch(`/api/users/${stu.id}/academics`, { attendance_percent: parseFloat(e.target.value) });
                              }
                            }}
                            onBlur={(e) => {
                              const val = parseFloat(e.target.value);
                              if (!Number.isNaN(val) && val !== att) {
                                apiPatch(`/api/users/${stu.id}/academics`, { attendance_percent: val });
                              }
                            }}
                            style={{ width: "66px", marginLeft: "4px", padding: "4px 6px", background: "#1e293b", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }}
                          />
                        </label>
                        <label style={{ fontSize: "12px", color: "#94a3b8" }}>
                          CGPA:
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            max="10"
                            key={`cgpa-${stu.id}-${cgpa}`}
                            defaultValue={cgpa}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                apiPatch(`/api/users/${stu.id}/academics`, { cgpa: parseFloat(e.target.value) });
                              }
                            }}
                            onBlur={(e) => {
                              const val = parseFloat(e.target.value);
                              if (!Number.isNaN(val) && val !== cgpa) {
                                apiPatch(`/api/users/${stu.id}/academics`, { cgpa: val });
                              }
                            }}
                            style={{ width: "66px", marginLeft: "4px", padding: "4px 6px", background: "#1e293b", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }}
                          />
                        </label>
                        <label style={{ fontSize: "12px", color: "#94a3b8" }}>
                          Backlogs:
                          <input
                            type="number"
                            step="1"
                            min="0"
                            key={`bl-${stu.id}-${backlogs}`}
                            defaultValue={backlogs}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                apiPatch(`/api/users/${stu.id}/academics`, { active_backlogs: parseInt(e.target.value, 10) });
                              }
                            }}
                            onBlur={(e) => {
                              const val = parseInt(e.target.value, 10);
                              if (!Number.isNaN(val) && val !== backlogs) {
                                apiPatch(`/api/users/${stu.id}/academics`, { active_backlogs: val });
                              }
                            }}
                            style={{ width: "54px", marginLeft: "4px", padding: "4px 6px", background: "#1e293b", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }}
                          />
                        </label>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}

          {/* STUDENT / ADMIN OD APPLICATION FORM WITH 75% MINIMUM GATE */}
          {can("od:apply") && (
            <div style={{ background: "#0f172a", padding: "16px", borderRadius: "8px", marginBottom: "20px", border: "1px solid #334155" }}>
              <h4 style={{ margin: "0 0 12px", color: "#38bdf8" }}>Create OD Application from PSGCAS Template</h4>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "10px", marginBottom: "10px" }}>
                <select
                  value={odForm.template_type}
                  onChange={(e) => applyTemplateToForm(e.target.value)}
                  style={{ padding: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }}
                >
                  {(data.od_templates || []).map((t) => (
                    <option key={t.id} value={t.title}>{t.title}</option>
                  ))}
                </select>
                <input
                  placeholder="Event / Symposium / Company Name"
                  value={odForm.event_name}
                  onChange={(e) => applyTemplateToForm(odForm.template_type, e.target.value, odForm.event_date)}
                  style={{ padding: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }}
                />
                <input
                  type="date"
                  value={odForm.event_date}
                  onChange={(e) => applyTemplateToForm(odForm.template_type, odForm.event_name, e.target.value)}
                  style={{ padding: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }}
                />
              </div>

              <textarea
                rows={8}
                placeholder="Select a template above or enter event details to auto-fill formal PSGCAS OD letter..."
                value={odForm.letter_body}
                onChange={(e) => setOdForm({ ...odForm, letter_body: e.target.value })}
                style={{ width: "100%", boxSizing: "border-box", padding: "10px", background: "#1e293b", color: "#f8fafc", border: "1px solid #475569", borderRadius: "4px", fontFamily: "inherit", marginBottom: "10px" }}
              />

              {(() => {
                const blocked = role === "student" && studentAtt < 75;
                return (
                  <div>
                    {blocked && (
                      <div style={{ background: "#7f1d1d", color: "#fecaca", padding: "10px 12px", borderRadius: "6px", marginBottom: "10px", fontSize: "13px", fontWeight: "600" }}>
                        OD Restricted: Your attendance is {studentAtt.toFixed(1)}% (minimum 75.0% required). Contact your Class Advisor or HOD.
                      </div>
                    )}
                    <button
                      disabled={blocked}
                      onClick={async () => {
                        const res = await apiPost("/api/od", {
                          ...odForm,
                          attendance_percent: studentAtt,
                        });
                        if (res) {
                          setOdForm({ template_type: "Technical Symposium / Hackathon", event_name: "", event_date: "", letter_body: "" });
                        }
                      }}
                      style={{
                        padding: "10px 18px",
                        background: blocked ? "#475569" : "#38bdf8",
                        color: blocked ? "#94a3b8" : "#0f172a",
                        border: "none",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        cursor: blocked ? "not-allowed" : "pointer",
                      }}
                    >
                      {blocked ? `OD Locked (${studentAtt.toFixed(1)}% < 75%)` : `Submit OD Request (${studentAtt.toFixed(1)}% Att.)`}
                    </button>
                  </div>
                );
              })()}
            </div>
          )}

          {data.ods.length === 0 && <p style={{ color: "#94a3b8" }}>No OD requests found.</p>}

          {data.ods.map((od) => (
            <div key={od.id} style={{ background: "#0f172a", padding: "14px", borderRadius: "6px", marginBottom: "10px", border: "1px solid #334155" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
                <div>
                  <strong>{od.event_name}</strong> — {od.student_name} ({od.event_date})
                  <div style={{ fontSize: "12px", color: "#94a3b8" }}>Template: {od.template_type || "Standard OD"}</div>
                  <div style={{ fontSize: "13px", color: od.status === "APPROVED" ? "#10b981" : "#38bdf8", fontWeight: "600", marginTop: "2px" }}>
                    Status: {od.status} {od.qr_code_hash && `| Signed Pass ID: ${od.qr_code_hash}`}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {od.status === "PENDING_ADVISOR" && can("od:approve_stage1") && (
                    <button onClick={() => apiPost(`/api/od/${od.id}/stage1`)} style={{ padding: "7px 12px", background: "#f59e0b", color: "#0f172a", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}>
                      Stage-1 Advisor Approve
                    </button>
                  )}
                  {od.status === "PENDING_HOD" && can("od:approve_stage2") && (
                    <button onClick={() => apiPost(`/api/od/${od.id}/stage2`)} style={{ padding: "7px 12px", background: "#10b981", color: "#0f172a", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}>
                      Stage-2 HOD Approve & Issue QR
                    </button>
                  )}
                  {od.status === "APPROVED" && (
                    <button onClick={() => handleViewOfficialPass(od.id)} style={{ padding: "7px 12px", background: "#38bdf8", color: "#0f172a", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}>
                      View / Print Official QR Pass
                    </button>
                  )}
                </div>
              </div>
              {od.letter_body && (
                <details style={{ marginTop: "8px", fontSize: "13px", color: "#cbd5e1" }}>
                  <summary style={{ cursor: "pointer", color: "#94a3b8" }}>View Submitted Application Letter</summary>
                  <pre style={{ whiteSpace: "pre-wrap", background: "#1e293b", padding: "10px", borderRadius: "4px", marginTop: "6px", fontFamily: "inherit" }}>
                    {od.letter_body}
                  </pre>
                </details>
              )}
            </div>
          ))}

          {/* OFFICIAL ISSUED OD PASS MODAL WITH SCANNABLE QR CODE */}
          {issuedPass && (
            <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", zIndex: 50 }}>
              <div style={{ background: "#ffffff", color: "#0f172a", padding: "28px", borderRadius: "10px", maxWidth: "640px", width: "100%", boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }}>
                <div style={{ borderBottom: "2px solid #0f172a", paddingBottom: "12px", marginBottom: "16px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: "18px" }}>{issuedPass.institution}</h2>
                    <div style={{ fontSize: "14px", fontWeight: "600", color: "#334155" }}>{issuedPass.department}</div>
                    <div style={{ fontSize: "12px", color: "#0284c7", fontWeight: "bold", marginTop: "4px" }}>OFFICIAL ON-DUTY (OD) PASS</div>
                    <div style={{ fontSize: "11px", color: "#475569", marginTop: "4px" }}>ID: <strong>{issuedPass.pass_number}</strong></div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <img
                      alt="QR Verification Code"
                      width={96}
                      height={96}
                      src={qrVerifyUrl}
                      style={{ border: "1px solid #cbd5e1", borderRadius: "6px", padding: "4px", background: "#fff" }}
                    />
                    <div style={{ fontSize: "10px", color: "#475569", marginTop: "2px" }}>Scan to Verify</div>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", fontSize: "13px", marginBottom: "14px", background: "#f8fafc", padding: "10px", borderRadius: "6px" }}>
                  <div><strong>Student:</strong> {issuedPass.student_name} {issuedPass.register_number ? `(${issuedPass.register_number})` : ""}</div>
                  <div><strong>Event Date:</strong> {issuedPass.event_date}</div>
                  <div><strong>Event:</strong> {issuedPass.event_name}</div>
                  <div><strong>Status:</strong> <span style={{ color: "#059669", fontWeight: "bold" }}>{issuedPass.status}</span></div>
                </div>

                <pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: "13px", lineHeight: "1.5", background: "#f8fafc", padding: "12px", borderRadius: "6px", border: "1px solid #e2e8f0" }}>
                  {issuedPass.letter_body}
                </pre>

                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#475569", marginTop: "14px", paddingTop: "10px", borderTop: "1px dashed #94a3b8" }}>
                  <span>Advisor Endorsed: {issuedPass.advisor_approved_at}</span>
                  <span>HOD Approved: {issuedPass.hod_approved_at}</span>
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "18px" }}>
                  <button onClick={() => window.print()} style={{ padding: "8px 16px", background: "#0284c7", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer" }}>
                    Print / Save PDF
                  </button>
                  <button onClick={() => setIssuedPass(null)} style={{ padding: "8px 16px", background: "#334155", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer" }}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODULE 3: DIGITAL PORTFOLIO (PRIVATE TO STUDENT, FILE UPLOADS + STAFF VERIFICATION) */}
      {tab === "portfolio" && (
        <div style={{ background: "#1e293b", padding: "20px", borderRadius: "8px" }}>
          <h3>{isStaff ? "All Students Digital Portfolio & Verification (Staff View)" : "My Private Achievements & Digital Portfolio"}</h3>
          <p style={{ fontSize: "13px", color: "#94a3b8", marginTop: "-8px", marginBottom: "16px" }}>
            {isStaff
              ? "Staff access enabled: Viewing portfolios and proofs submitted across all students."
              : "Private student workspace: Only you and authorized department staff can view your portfolio records."}
          </p>

          {can("portfolio:submit") && (
            <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap", alignItems: "center", background: "#0f172a", padding: "12px", borderRadius: "6px" }}>
              <input placeholder="Title (e.g. AWS Cloud Cert)" value={achForm.title} onChange={(e) => setAchForm({ ...achForm, title: e.target.value })} style={{ padding: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
              <select value={achForm.category} onChange={(e) => setAchForm({ ...achForm, category: e.target.value })} style={{ padding: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }}>
                <option>Certification</option>
                <option>Hackathon</option>
                <option>Event Photo / Media</option>
                <option>Project</option>
              </select>
              <input placeholder="Skills (Python, React)" value={achForm.skills} onChange={(e) => setAchForm({ ...achForm, skills: e.target.value })} style={{ padding: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
              <input placeholder="External Link (Optional)" value={achForm.proof_url} onChange={(e) => setAchForm({ ...achForm, proof_url: e.target.value })} style={{ padding: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
              <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={(e) => setAchFile(e.target.files?.[0] || null)} style={{ fontSize: "13px", color: "#cbd5e1" }} />
              <button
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
                style={{ padding: "8px 16px", background: "#38bdf8", color: "#0f172a", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}
              >
                Upload to Portfolio
              </button>
            </div>
          )}

          {data.achievements.length === 0 && <p style={{ color: "#94a3b8" }}>No portfolio items found.</p>}

          {data.achievements.map((a) => (
            <div key={a.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#0f172a", padding: "12px", borderRadius: "6px", marginBottom: "10px", flexWrap: "wrap", gap: "10px" }}>
              <div>
                <strong>{a.title}</strong> [{a.category}] — {a.student_name} | Skills: {a.skills}
                {a.proof_url && (
                  <div>
                    <a href={a.proof_url} target="_blank" rel="noreferrer" style={{ color: "#38bdf8", fontSize: "13px" }}>
                      View External Proof Link
                    </a>
                  </div>
                )}
                {a.file_data && (
                  <div>
                    <a href={a.file_data} download={a.file_name || "certificate"} style={{ color: "#10b981", fontSize: "13px" }}>
                      Download Uploaded Certificate / Proof ({a.file_name})
                    </a>
                  </div>
                )}
                <div style={{ fontSize: "13px", color: a.verified ? "#10b981" : "#f59e0b" }}>
                  {a.verified ? "Verified by Faculty" : "Pending Verification"}
                </div>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                {!a.verified && can("portfolio:verify") && (
                  <button onClick={() => apiPost(`/api/achievements/${a.id}/verify`)} style={{ padding: "6px 12px", background: "#10b981", color: "#0f172a", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}>
                    Verify
                  </button>
                )}
                {(a.student_id === profile.id || role === "hod" || role === "admin") && (
                  <button onClick={() => apiDelete(`/api/achievements/${a.id}`)} style={{ padding: "6px 12px", background: "#ef4444", color: "#fff", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}>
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
          <div style={{ background: "#1e293b", padding: "20px", borderRadius: "8px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "15px" }}>
              <h3 style={{ margin: 0 }}>4A. Self-Paced Aptitude & HR Practice Engine</h3>
              {can("placement:generate_questions") && (
                <button
                  disabled={generating}
                  onClick={handleGenerateQuestions}
                  style={{ padding: "8px 14px", borderRadius: "4px", border: "none", cursor: generating ? "wait" : "pointer", background: "#10b981", color: "#0f172a", fontWeight: "bold" }}
                >
                  {generating ? "Generating..." : `+ Generate 5 Fresh ${practiceCat} Questions`}
                </button>
              )}
            </div>
            <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
              {["General Aptitude", "Technical Aptitude", "HR"].map((cat) => (
                <button key={cat} onClick={() => setPracticeCat(cat)} style={{ padding: "6px 14px", borderRadius: "4px", border: "none", cursor: "pointer", background: practiceCat === cat ? "#38bdf8" : "#0f172a", color: practiceCat === cat ? "#0f172a" : "#fff", fontWeight: "bold" }}>
                  {cat}
                </button>
              ))}
            </div>

            {can("placement:add_question") && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "8px", marginBottom: "16px", background: "#0f172a", padding: "12px", borderRadius: "6px" }}>
                <select value={qForm.category} onChange={(e) => setQForm({ ...qForm, category: e.target.value })} style={{ padding: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}>
                  <option>General Aptitude</option>
                  <option>Technical Aptitude</option>
                  <option>HR</option>
                </select>
                <input placeholder="Question text" value={qForm.question} onChange={(e) => setQForm({ ...qForm, question: e.target.value })} style={{ padding: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
                <input placeholder="Option A" value={qForm.option_a} onChange={(e) => setQForm({ ...qForm, option_a: e.target.value })} style={{ padding: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
                <input placeholder="Option B" value={qForm.option_b} onChange={(e) => setQForm({ ...qForm, option_b: e.target.value })} style={{ padding: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
                <input placeholder="Option C" value={qForm.option_c} onChange={(e) => setQForm({ ...qForm, option_c: e.target.value })} style={{ padding: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
                <input placeholder="Option D" value={qForm.option_d} onChange={(e) => setQForm({ ...qForm, option_d: e.target.value })} style={{ padding: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
                <select value={qForm.correct_option} onChange={(e) => setQForm({ ...qForm, correct_option: e.target.value })} style={{ padding: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}>
                  <option value="A">Correct: A</option>
                  <option value="B">Correct: B</option>
                  <option value="C">Correct: C</option>
                  <option value="D">Correct: D</option>
                </select>
                <button onClick={() => apiPost("/api/questions", qForm)} style={{ padding: "8px", background: "#10b981", border: "none", fontWeight: "bold", cursor: "pointer" }}>+ Add Question</button>
              </div>
            )}

            {filteredQuestions.map((q) => {
              const chosen = selectedAnswers[q.id];
              return (
                <div key={q.id} style={{ background: "#0f172a", padding: "12px", borderRadius: "6px", marginBottom: "10px" }}>
                  <p style={{ margin: "0 0 10px", fontWeight: "bold" }}>{q.question}</p>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                    {["A", "B", "C", "D"].map((opt) => {
                      const text = q[`option_${opt.toLowerCase()}`];
                      const isCorrect = opt === q.correct_option;
                      let bg = "#1e293b";
                      if (chosen === opt) bg = isCorrect ? "#10b981" : "#ef4444";
                      return (
                        <button key={opt} onClick={() => setSelectedAnswers({ ...selectedAnswers, [q.id]: opt })} style={{ textAlign: "left", padding: "8px", background: bg, color: "#fff", border: "1px solid #334155", borderRadius: "4px", cursor: "pointer" }}>
                          <strong>{opt}.</strong> {text}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {can("placement:guidance") && (
            <div style={{ background: "#1e293b", padding: "20px", borderRadius: "8px" }}>
              <h3>4B. Career Guidance Recommendation Engine</h3>
              <form onSubmit={handleCareerGuidance} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "10px", marginBottom: "15px" }}>
                <div>
                  <label style={{ fontSize: "12px", color: "#94a3b8" }}>Current CGPA</label>
                  <input type="number" step="0.01" value={guidanceInput.cgpa} onChange={(e) => setGuidanceInput({ ...guidanceInput, cgpa: parseFloat(e.target.value) })} style={{ width: "100%", padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
                </div>
                <div>
                  <label style={{ fontSize: "12px", color: "#94a3b8" }}>Technical Skills</label>
                  <input value={guidanceInput.skills} onChange={(e) => setGuidanceInput({ ...guidanceInput, skills: e.target.value })} style={{ width: "100%", padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
                </div>
                <div>
                  <label style={{ fontSize: "12px", color: "#94a3b8" }}>Primary Interest Domain</label>
                  <input value={guidanceInput.interest_area} onChange={(e) => setGuidanceInput({ ...guidanceInput, interest_area: e.target.value })} style={{ width: "100%", padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
                </div>
                <div>
                  <label style={{ fontSize: "12px", color: "#94a3b8" }}>Practice Test Score (%)</label>
                  <input type="number" value={guidanceInput.practice_score_percent} onChange={(e) => setGuidanceInput({ ...guidanceInput, practice_score_percent: parseFloat(e.target.value) })} style={{ width: "100%", padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
                </div>
                <button type="submit" style={{ alignSelf: "end", padding: "9px 16px", background: "#38bdf8", color: "#0f172a", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}>Analyze Best Career Path</button>
              </form>
              {guidanceResult && (
                <div style={{ background: "#0f172a", padding: "14px", borderRadius: "6px", borderLeft: "4px solid #10b981" }}>
                  <div><strong>Best-Fit Role:</strong> <span style={{ color: "#38bdf8" }}>{guidanceResult.recommended_role}</span></div>
                  <div><strong>Target Readiness Tier:</strong> {guidanceResult.readiness_tier}</div>
                  <div><strong>Recommended Action Plan:</strong> {guidanceResult.action_plan}</div>
                </div>
              )}
            </div>
          )}

          <div style={{ background: "#1e293b", padding: "20px", borderRadius: "8px" }}>
            <h3>4C. Campus Recruitment Drives</h3>
            {can("placement:create_drive") && (
              <div style={{ display: "flex", gap: "8px", marginBottom: "15px", flexWrap: "wrap" }}>
                <input placeholder="Company" value={driveForm.company_name} onChange={(e) => setDriveForm({ ...driveForm, company_name: e.target.value })} style={{ padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
                <input placeholder="Role" value={driveForm.role_title} onChange={(e) => setDriveForm({ ...driveForm, role_title: e.target.value })} style={{ padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
                <input placeholder="Package" value={driveForm.package_lpa} onChange={(e) => setDriveForm({ ...driveForm, package_lpa: e.target.value })} style={{ padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
                <input type="number" step="0.1" placeholder="Min CGPA" value={driveForm.min_cgpa} onChange={(e) => setDriveForm({ ...driveForm, min_cgpa: parseFloat(e.target.value) })} style={{ width: "90px", padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
                <button onClick={() => apiPost("/api/drives", driveForm)} style={{ padding: "8px 16px", background: "#10b981", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}>Publish Drive</button>
              </div>
            )}
            {data.drives.map((d) => {
              const applied = data.applications.some((app) => app.drive_id === d.id && app.student_id === profile.id);
              return (
                <div key={d.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#0f172a", padding: "12px", borderRadius: "6px", marginBottom: "10px" }}>
                  <div>
                    <strong>{d.company_name}</strong> — {d.role_title} ({d.package_lpa})
                    <div style={{ fontSize: "13px", color: "#94a3b8" }}>Min CGPA: {d.min_cgpa} | Max Backlogs: {d.max_backlogs}</div>
                  </div>
                  {can("placement:apply") && (
                    <button disabled={applied} onClick={() => apiPost("/api/drives/apply", { drive_id: d.id })} style={{ padding: "8px 14px", background: applied ? "#475569" : "#38bdf8", color: applied ? "#cbd5e1" : "#0f172a", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: applied ? "default" : "pointer" }}>
                      {applied ? "Applied" : "Apply Now"}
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
        <div style={{ background: "#1e293b", padding: "20px", borderRadius: "8px" }}>
          <h3>Active Session Permissions ({role.toUpperCase()})</h3>
          <p style={{ fontSize: "13px", color: "#94a3b8" }}>
            Your permissions are cryptographically bound to your authenticated account.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {(data.permissions || []).map((perm) => (
              <span key={perm} style={{ padding: "6px 12px", background: "#0f172a", border: "1px solid #38bdf8", color: "#38bdf8", borderRadius: "6px", fontSize: "13px", fontWeight: "600" }}>
                {perm}
              </span>
            ))}
          </div>

          {can("users:manage") && (
            <div style={{ marginTop: "24px", paddingTop: "16px", borderTop: "1px solid #334155" }}>
              <h4>Admin Account Management (Add / Remove Users)</h4>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "8px", marginBottom: "14px" }}>
                <input placeholder="Full Name" value={userForm.name} onChange={(e) => setUserForm({ ...userForm, name: e.target.value })} style={{ padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
                <input placeholder="Register No / Staff ID" value={userForm.register_number} onChange={(e) => setUserForm({ ...userForm, register_number: e.target.value })} style={{ padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
                <input placeholder="Email" value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} style={{ padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
                <select value={userForm.role} onChange={(e) => setUserForm({ ...userForm, role: e.target.value })} style={{ padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }}>
                  <option value="student">Student</option>
                  <option value="advisor">Class Advisor</option>
                  <option value="hod">HOD</option>
                  <option value="admin">Admin</option>
                </select>
                <input type="number" step="0.01" placeholder="CGPA" value={userForm.cgpa} onChange={(e) => setUserForm({ ...userForm, cgpa: parseFloat(e.target.value) })} style={{ padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
                <input type="number" step="0.1" placeholder="Attendance %" value={userForm.attendance_percent} onChange={(e) => setUserForm({ ...userForm, attendance_percent: parseFloat(e.target.value) })} style={{ padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
                <button
                  onClick={async () => {
                    const res = await apiPost("/api/users", userForm);
                    if (res) setUserForm({ name: "", register_number: "", email: "", role: "student", cgpa: 8.0, attendance_percent: 85.0, active_backlogs: 0 });
                  }}
                  style={{ padding: "8px", background: "#10b981", color: "#0f172a", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}
                >
                  + Create User
                </button>
              </div>

              {data.users.map((u) => (
                <div key={u.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#0f172a", padding: "10px 12px", borderRadius: "6px", marginBottom: "8px" }}>
                  <div>
                    <strong>{u.name}</strong> ({u.register_number}) — <span style={{ color: "#38bdf8" }}>{u.role.toUpperCase()}</span> | {u.email}
                  </div>
                  {u.id !== profile.id && (
                    <button onClick={() => apiDelete(`/api/users/${u.id}`)} style={{ padding: "5px 10px", background: "#ef4444", color: "#fff", border: "none", borderRadius: "4px", fontSize: "12px", cursor: "pointer" }}>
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
  );
}