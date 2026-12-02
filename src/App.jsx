import React, { useState, useEffect } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function App() {
  const [role, setRole] = useState("student");
  const [tab, setTab] = useState("ai");
  const [data, setData] = useState({ users: [], docs: [], ods: [], achievements: [], questions: [], drives: [], applications: [], permissions: {} });
  const [toast, setToast] = useState("");

  // Module 1 States
  const [question, setQuestion] = useState("");
  const [chatHistory, setChatHistory] = useState([{ sender: "bot", text: "Welcome to CT Sphere AI Helpdesk. Ask about syllabus units or OD rules." }]);
  const [docForm, setDocForm] = useState({ title: "", category: "Syllabus", content: "" });

  // Module 2 States
  const [odForm, setOdForm] = useState({ event_name: "", event_date: "" });

  // Module 3 States
  const [achForm, setAchForm] = useState({ title: "", category: "Certification", skills: "", proof_url: "" });

  // Module 4 States
  const [practiceCat, setPracticeCat] = useState("General Aptitude");
  const [generating, setGenerating] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [qForm, setQForm] = useState({ category: "General Aptitude", question: "", option_a: "", option_b: "", option_c: "", option_d: "", correct_option: "A" });
  const [guidanceInput, setGuidanceInput] = useState({ cgpa: 8.65, skills: "Python, React, SQL", interest_area: "Full-Stack & AI", practice_score_percent: 80 });
  const [guidanceResult, setGuidanceResult] = useState(null);
  const [driveForm, setDriveForm] = useState({ company_name: "", role_title: "", package_lpa: "", min_cgpa: 7.5, max_backlogs: 0 });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const fetchState = async () => {
    try {
      const res = await fetch(`${API_URL}/api/state`);
      const json = await res.json();
      setData(json);
    } catch {
      notify("Connecting to backend...");
    }
  };

  useEffect(() => {
    fetchState();
  }, []);

  const currentUser = data.users.find((u) => u.role === role) || { id: 1, name: "Arjun Karthik", cgpa: 8.65, attendance_percent: 82.5, active_backlogs: 0 };
  const can = (perm) => (data.permissions[role] || []).includes(perm);

  const apiPost = async (path, body = {}) => {
    const res = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Role": role },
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

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", background: "#0f172a", color: "#f8fafc", minHeight: "100vh", padding: "20px" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #334155", paddingBottom: "15px", marginBottom: "20px", flexWrap: "wrap", gap: "10px" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "24px", color: "#38bdf8" }}>CT Sphere</h1>
          <small style={{ color: "#94a3b8" }}>Computer Technology Department Portal | Active: {currentUser.name} ({role.toUpperCase()})</small>
        </div>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <label style={{ fontSize: "14px", color: "#cbd5e1" }}>Role:</label>
          <select value={role} onChange={(e) => setRole(e.target.value)} style={{ padding: "8px 12px", borderRadius: "6px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}>
            <option value="student">Student</option>
            <option value="advisor">Class Advisor</option>
            <option value="tpo">Placement Coordinator (TPO)</option>
            <option value="hod">Head of Department (HOD)</option>
            <option value="admin">System Admin</option>
          </select>
        </div>
      </header>

      {toast && <div style={{ background: "#0284c7", padding: "10px 16px", borderRadius: "6px", marginBottom: "15px", fontWeight: "bold" }}>{toast}</div>}

      <nav style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
        {[
          { id: "ai", label: "1. AI Helpdesk" },
          { id: "od", label: "2. OD Workflow" },
          { id: "portfolio", label: "3. Digital Portfolio" },
          { id: "placement", label: "4. Placement & Career Guidance" },
          { id: "rbac", label: "5. RBAC Matrix" },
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

      {/* MODULE 1: AI HELPDESK */}
      {tab === "ai" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "20px" }}>
          <div style={{ background: "#1e293b", padding: "20px", borderRadius: "8px" }}>
            <h3>Department AI Chatbot</h3>
            <div style={{ height: "250px", overflowY: "auto", background: "#0f172a", padding: "12px", borderRadius: "6px", marginBottom: "12px" }}>
              {chatHistory.map((m, idx) => (
                <div key={idx} style={{ marginBottom: "10px", textAlign: m.sender === "user" ? "right" : "left" }}>
                  <span style={{ display: "inline-block", padding: "8px 12px", borderRadius: "8px", background: m.sender === "user" ? "#0284c7" : "#334155" }}>{m.text}</span>
                </div>
              ))}
            </div>
            <form onSubmit={handleAskAI} style={{ display: "flex", gap: "8px" }}>
              <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask syllabus or circular query..." style={{ flex: 1, padding: "10px", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#fff" }} />
              <button type="submit" style={{ padding: "10px 16px", background: "#38bdf8", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer" }}>Ask</button>
            </form>
          </div>

          <div style={{ background: "#1e293b", padding: "20px", borderRadius: "8px" }}>
            <h3>Department Knowledge Base</h3>
            {can("ai:upload_doc") && (
              <div style={{ marginBottom: "16px", display: "flex", flexDirection: "column", gap: "8px" }}>
                <input placeholder="Title" value={docForm.title} onChange={(e) => setDocForm({ ...docForm, title: e.target.value })} style={{ padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
                <textarea placeholder="Syllabus or circular content..." value={docForm.content} onChange={(e) => setDocForm({ ...docForm, content: e.target.value })} style={{ padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
                <button onClick={() => apiPost("/api/ai/docs", { ...docForm, uploaded_by: currentUser.name })} style={{ padding: "8px", background: "#10b981", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}>+ Index Document</button>
              </div>
            )}
            {data.docs.map((d) => (
              <div key={d.id} style={{ background: "#0f172a", padding: "10px", borderRadius: "6px", marginBottom: "8px" }}>
                <strong>{d.title}</strong> <span style={{ fontSize: "12px", color: "#38bdf8" }}>({d.category})</span>
                <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#cbd5e1" }}>{d.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 2: OD WORKFLOW */}
      {tab === "od" && (
        <div style={{ background: "#1e293b", padding: "20px", borderRadius: "8px" }}>
          <h3>Multi-Stage On-Duty (OD) Approval Pipeline</h3>
          {can("od:apply") && (
            <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
              <input placeholder="Event / Symposium Name" value={odForm.event_name} onChange={(e) => setOdForm({ ...odForm, event_name: e.target.value })} style={{ padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
              <input type="date" value={odForm.event_date} onChange={(e) => setOdForm({ ...odForm, event_date: e.target.value })} style={{ padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
              <button onClick={() => apiPost("/api/od", { ...odForm, student_id: currentUser.id, student_name: currentUser.name, attendance_percent: currentUser.attendance_percent })} style={{ padding: "8px 16px", background: "#38bdf8", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}>Apply OD ({currentUser.attendance_percent}% Att.)</button>
            </div>
          )}
          {data.ods.map((od) => (
            <div key={od.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#0f172a", padding: "12px", borderRadius: "6px", marginBottom: "10px" }}>
              <div>
                <strong>{od.event_name}</strong> — {od.student_name} ({od.event_date})
                <div style={{ fontSize: "13px", color: "#38bdf8" }}>Status: {od.status} {od.qr_code_hash && `| QR Pass: ${od.qr_code_hash}`}</div>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                {od.status === "PENDING_ADVISOR" && can("od:approve_stage1") && (
                  <button onClick={() => apiPost(`/api/od/${od.id}/stage1`)} style={{ padding: "6px 12px", background: "#f59e0b", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}>Stage-1 Endorse</button>
                )}
                {od.status === "PENDING_HOD" && can("od:approve_stage2") && (
                  <button onClick={() => apiPost(`/api/od/${od.id}/stage2`)} style={{ padding: "6px 12px", background: "#10b981", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}>Stage-2 Sign-Off</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODULE 3: DIGITAL PORTFOLIO */}
      {tab === "portfolio" && (
        <div style={{ background: "#1e293b", padding: "20px", borderRadius: "8px" }}>
          <h3>Student Achievements, Certifications & Media Portfolio</h3>
          {can("portfolio:submit") && (
            <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
              <input placeholder="Title (e.g. AWS Cloud Cert)" value={achForm.title} onChange={(e) => setAchForm({ ...achForm, title: e.target.value })} style={{ padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
              <select value={achForm.category} onChange={(e) => setAchForm({ ...achForm, category: e.target.value })} style={{ padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }}>
                <option>Certification</option>
                <option>Hackathon</option>
                <option>Event Photo / Media</option>
                <option>Project</option>
              </select>
              <input placeholder="Skills (Python, React)" value={achForm.skills} onChange={(e) => setAchForm({ ...achForm, skills: e.target.value })} style={{ padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
              <input placeholder="Photo / Certificate Link (URL)" value={achForm.proof_url} onChange={(e) => setAchForm({ ...achForm, proof_url: e.target.value })} style={{ padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
              <button onClick={() => apiPost("/api/achievements", { ...achForm, student_id: currentUser.id, student_name: currentUser.name })} style={{ padding: "8px 16px", background: "#38bdf8", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}>Add to Portfolio</button>
            </div>
          )}
          {data.achievements.map((a) => (
            <div key={a.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#0f172a", padding: "12px", borderRadius: "6px", marginBottom: "10px" }}>
              <div>
                <strong>{a.title}</strong> [{a.category}] — {a.student_name} | Skills: {a.skills}
                {a.proof_url && <div><a href={a.proof_url} target="_blank" rel="noreferrer" style={{ color: "#38bdf8", fontSize: "13px" }}>View Attached Certificate / Photo</a></div>}
                <div style={{ fontSize: "13px", color: a.verified ? "#10b981" : "#f59e0b" }}>{a.verified ? "Verified by Faculty" : "Pending Verification"}</div>
              </div>
              {!a.verified && can("portfolio:verify") && (
                <button onClick={() => apiPost(`/api/achievements/${a.id}/verify`)} style={{ padding: "6px 12px", background: "#10b981", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}>Verify</button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* MODULE 4: PLACEMENT PRACTICE, CAREER GUIDANCE & DRIVES */}
      {tab === "placement" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* 4A: Categorized Aptitude & HR Practice Engine */}
          <div style={{ background: "#1e293b", padding: "20px", borderRadius: "8px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "15px" }}>
              <h3 style={{ margin: 0 }}>4A. Categorized Aptitude & HR Practice Engine</h3>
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

          {/* 4B: Multi-Input Career Guidance Engine */}
          <div style={{ background: "#1e293b", padding: "20px", borderRadius: "8px" }}>
            <h3>4B. Career Guidance Recommendation Engine</h3>
            <form onSubmit={handleCareerGuidance} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "10px", marginBottom: "15px" }}>
              <div>
                <label style={{ fontSize: "12px", color: "#94a3b8" }}>Current CGPA</label>
                <input type="number" step="0.01" value={guidanceInput.cgpa} onChange={(e) => setGuidanceInput({ ...guidanceInput, cgpa: parseFloat(e.target.value) })} style={{ width: "100%", padding: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
              </div>
              <div>
                <label style={{ fontSize: "12px", color: "#94a3b8" }}>Verified Technical Skills</label>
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
              <button type="submit" style={{ alignSelf: "end", padding: "9px 16px", background: "#38bdf8", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}>Analyze Best Career Path</button>
            </form>
            {guidanceResult && (
              <div style={{ background: "#0f172a", padding: "14px", borderRadius: "6px", borderLeft: "4px solid #10b981" }}>
                <div><strong>Best-Fit Role:</strong> <span style={{ color: "#38bdf8" }}>{guidanceResult.recommended_role}</span></div>
                <div><strong>Target Readiness Tier:</strong> {guidanceResult.readiness_tier}</div>
                <div><strong>Recommended Action Plan:</strong> {guidanceResult.action_plan}</div>
              </div>
            )}
          </div>

          {/* 4C: Placement Drives */}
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
              const applied = data.applications.some((app) => app.drive_id === d.id && app.student_id === currentUser.id);
              return (
                <div key={d.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#0f172a", padding: "12px", borderRadius: "6px", marginBottom: "10px" }}>
                  <div>
                    <strong>{d.company_name}</strong> — {d.role_title} ({d.package_lpa})
                    <div style={{ fontSize: "13px", color: "#94a3b8" }}>Min CGPA: {d.min_cgpa} | Max Backlogs: {d.max_backlogs}</div>
                  </div>
                  {can("placement:apply") && (
                    <button disabled={applied} onClick={() => apiPost("/api/drives/apply", { drive_id: d.id, student_id: currentUser.id })} style={{ padding: "8px 14px", background: applied ? "#475569" : "#38bdf8", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: applied ? "default" : "pointer" }}>
                      {applied ? "Applied" : "Apply Now"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODULE 5: RBAC MATRIX */}
      {tab === "rbac" && (
        <div style={{ background: "#1e293b", padding: "20px", borderRadius: "8px" }}>
          <h3>RBAC Permission Scopes</h3>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #475569" }}>
                <th style={{ padding: "10px" }}>Role</th>
                <th style={{ padding: "10px" }}>Granted Permissions</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(data.permissions).map(([r, perms]) => (
                <tr key={r} style={{ borderBottom: "1px solid #334155" }}>
                  <td style={{ padding: "10px", fontWeight: "bold", color: "#38bdf8" }}>{r.toUpperCase()}</td>
                  <td style={{ padding: "10px" }}>{perms.join(", ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}