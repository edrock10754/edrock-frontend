import { useEffect, useState } from "react";
import { api } from "../api";

function fmtTime(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return "—";
  }
}

export default function TeacherPage({ token, section = "learning" }) {
  const [dashboard, setDashboard] = useState(null);
  const [classId, setClassId] = useState("");
  const [students, setStudents] = useState(null);
  const [studentId, setStudentId] = useState("");
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  async function loadDashboard() {
    try {
      setError("");
      setDashboard(await api.teacherDashboard(token));
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, [token]);

  async function loadClassStudents() {
    if (!classId) return;
    try {
      setError("");
      setStudents(await api.teacherClassStudents(token, classId));
      setProfile(null);
    } catch (e) {
      setError(e.message);
    }
  }

  async function loadStudentProfile() {
    if (!classId || !studentId) return;
    try {
      setError("");
      setProfile(await api.teacherStudentProfile(token, classId, studentId));
    } catch (e) {
      setError(e.message);
      setProfile(null);
    }
  }

  const kpiBlock = (
    <div className="kpi-grid">
      <div className="card kpi">
        <p className="muted">Classes</p>
        <h3>{dashboard?.classes?.length ?? "0"}</h3>
      </div>
      <div className="card kpi">
        <p className="muted">Alerts</p>
        <h3>{dashboard?.alerts?.length ?? "0"}</h3>
      </div>
      <div className="card kpi">
        <p className="muted">Attendance</p>
        <h3>94%</h3>
      </div>
      <div className="card kpi">
        <p className="muted">Curriculum</p>
        <h3>82%</h3>
      </div>
    </div>
  );

  const classesTable = (
    <section className="card">
      <h3 className="display-serif-xs">Your classes</h3>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Class</th>
              <th>Learners</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {(dashboard?.classes || []).map((c) => (
              <tr key={c.id}>
                <td>
                  <strong>{c.name}</strong>
                </td>
                <td>{c.studentCount}</td>
                <td>
                  <button type="button" className="text-like" onClick={() => setClassId(String(c.id))}>
                    Select
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );

  const rosterSection = (
    <section className="card">
      <h3 className="display-serif-xs">Class roster</h3>
      <p className="muted">Engagement and quiz averages for each learner.</p>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Learner</th>
              <th>Engagement</th>
              <th>Quiz avg</th>
              <th>Missed</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {(students?.students || []).map((s) => (
              <tr key={s.id}>
                <td>
                  <strong>{s.firstName}</strong>
                </td>
                <td>
                  <span className={`chip ${s.heatStatus === "LOW" ? "chip--warn" : "chip--success"}`}>{s.heatStatus}</span>
                </td>
                <td>
                  <strong>{Number(s.avgQuizPercent || 0).toFixed(1)}%</strong>
                </td>
                <td>{s.missedLessons}</td>
                <td>
                  <button
                    type="button"
                    className="text-like"
                    onClick={() => {
                      setStudentId(String(s.id));
                      setProfile(null);
                    }}
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="toolbar-row" style={{ marginTop: "1.5rem", paddingTop: "1.5rem", borderTop: "1px solid var(--border-light)" }}>
        <div style={{ flex: 1, minWidth: "140px" }}>
          <label>Student ID</label>
          <input placeholder="e.g. 4" value={studentId} onChange={(e) => setStudentId(e.target.value)} />
        </div>
        <button type="button" className="primary btn-inline" onClick={loadStudentProfile}>
          View profile
        </button>
      </div>

      {profile && (
        <div className="profile-card">
          <h4 className="display-serif-xs">{profile.firstName}&apos;s profile</h4>
          <div className="row" style={{ margin: "1rem 0" }}>
            <div>
              <p className="muted" style={{ fontSize: "0.8rem" }}>
                Lessons complete
              </p>
              <p style={{ fontWeight: 800, fontSize: "1.2rem" }}>{Number(profile.lessonCompletionRate ?? 0).toFixed(0)}%</p>
            </div>
            <div>
              <p className="muted" style={{ fontSize: "0.8rem" }}>
                Class rank
              </p>
              <p style={{ fontWeight: 800, fontSize: "1.2rem" }}>#{profile.leaderboardRank ?? "—"}</p>
            </div>
          </div>
          {profile.teacherNotes && (
            <p className="muted" style={{ fontStyle: "italic" }}>
              {profile.teacherNotes}
            </p>
          )}
          <h5 className="subcard-title">Quiz history</h5>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Topic</th>
                  <th>Score</th>
                  <th>When</th>
                </tr>
              </thead>
              <tbody>
                {(profile.quizScores || []).map((z, i) => (
                  <tr key={`${z.quizTitle}-${i}-${z.completedAt}`}>
                    <td>{z.quizTitle}</td>
                    <td>
                      <strong>
                        {z.score} / {z.maxScore}
                      </strong>
                    </td>
                    <td className="muted">{fmtTime(z.completedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );

  if (section === "overview") {
    return (
      <div className="stack-spaced portal-screen">
        {error && <p className="error">{error}</p>}
        {kpiBlock}
        <p className="muted">Open Learning to manage classes and learners.</p>
      </div>
    );
  }

  if (section === "progress") {
    return (
      <div className="stack-spaced portal-screen">
        {error && <p className="error">{error}</p>}
        <div>
          <h2 className="display-serif-xs">Alerts & insights</h2>
          <p className="muted">Students who may need extra support.</p>
        </div>
        <section className="card">
          {(dashboard?.alerts || []).length === 0 ? (
            <p className="muted">No alerts right now — great job!</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Message</th>
                  </tr>
                </thead>
                <tbody>
                  {(dashboard?.alerts || []).map((a, i) => (
                    <tr key={`${a.studentName}-${i}`}>
                      <td>{a.studentName}</td>
                      <td>{a.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="stack-spaced portal-screen">
      {error && <p className="error">{error}</p>}
      <div className="card">
        <h2 className="display-serif-xs">Teacher workspace</h2>
        <p className="muted">See your classes, learners, and how everyone is doing.</p>
        <div className="toolbar-row">
          <button type="button" className="primary btn-inline" onClick={loadDashboard}>
            Refresh
          </button>
          <input placeholder="Class ID" value={classId} onChange={(e) => setClassId(e.target.value)} />
          <button type="button" className="btn-outline btn-inline" onClick={loadClassStudents}>
            Load roster
          </button>
        </div>
      </div>
      {classesTable}
      {rosterSection}
    </div>
  );
}
