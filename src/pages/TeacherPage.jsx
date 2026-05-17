import { useState } from "react";
import { api } from "../api";

function fmtTime(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return "—";
  }
}

export default function TeacherPage({ token }) {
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

  return (
    <div className="stack-spaced">
      {error && <p className="error">{error}</p>}
      <div className="card">
        <h2 className="display-serif-xs">Faculty Workspace</h2>
        <p className="muted">Manage your classrooms, review student performance, and track curriculum progress.</p>
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
          <button className="primary" style={{ width: 'auto', marginTop: 0 }} onClick={loadDashboard}>
            Sync Dashboard
          </button>
          <input style={{ width: '200px' }} placeholder="Enter Class ID" value={classId} onChange={(e) => setClassId(e.target.value)} />
          <button type="button" className="btn-outline" style={{ width: 'auto' }} onClick={loadClassStudents}>
            Load Roster
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="card kpi">
          <p className="muted">Active Classes</p>
          <h3>{dashboard?.classes?.length ?? "0"}</h3>
        </div>
        <div className="card kpi">
          <p className="muted">Pending Alerts</p>
          <h3>{dashboard?.alerts?.length ?? "0"}</h3>
        </div>
        <div className="card kpi">
          <p className="muted">Avg Attendance</p>
          <h3>94%</h3>
        </div>
        <div className="card kpi">
          <p className="muted">Curriculum Depth</p>
          <h3>82%</h3>
        </div>
      </div>

      <section className="card">
        <h3 className="display-serif-xs">Classroom Overview</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Class Name</th>
              <th>Campus</th>
              <th>Learners</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {(dashboard?.classes || []).map((c) => (
              <tr key={c.id}>
                <td style={{ fontWeight: 600 }}>{c.name}</td>
                <td><span className="badge glow" style={{ background: 'rgba(255,255,255,0.05)', boxShadow: 'none' }}>Main Campus</span></td>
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
      </section>

      <section className="card">
        <h3 className="display-serif-xs">Learner Performance Roster</h3>
        <p className="muted">Real-time analysis of student engagement and assessment averages.</p>
        <table className="table">
          <thead>
            <tr>
              <th>Learner</th>
              <th>Engagement</th>
              <th>Quiz Avg</th>
              <th>Absences</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {(students?.students || []).map((s) => (
              <tr key={s.id}>
                <td style={{ fontWeight: 600 }}>{s.firstName} {s.lastName}</td>
                <td>
                  <span className="badge glow" style={{ 
                    background: s.heatStatus === 'LOW' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)',
                    color: s.heatStatus === 'LOW' ? '#ef4444' : '#22c55e',
                    boxShadow: 'none'
                  }}>
                    {s.heatStatus}
                  </span>
                </td>
                <td style={{ fontWeight: 700 }}>{Number(s.avgQuizPercent || 0).toFixed(1)}%</td>
                <td>{s.missedLessons}</td>
                <td>
                  <button type="button" className="text-like" onClick={() => { setStudentId(String(s.id)); setProfile(null); }}>
                    Inspect
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ marginTop: '3rem', borderTop: '1px solid var(--glass-border)', paddingTop: '2rem' }}>
          <h4 className="display-serif-xs" style={{ fontSize: '1rem' }}>Detailed Inspection</h4>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', marginTop: '1rem' }}>
            <div style={{ flex: 1 }}>
              <label>Student System ID</label>
              <input style={{ marginTop: 0 }} placeholder="Enter ID" value={studentId} onChange={(e) => setStudentId(e.target.value)} />
            </div>
            <button type="button" className="primary" style={{ width: 'auto', marginTop: 0 }} onClick={loadStudentProfile}>
              Analyze History
            </button>
          </div>
        </div>

        {profile && (
          <div className="card" style={{ marginTop: '2rem', background: 'rgba(255,255,255,0.02)' }}>
            <h4 style={{ color: 'var(--accent-secondary)' }}>{profile.firstName}&apos;s Academic Profile</h4>
            <div style={{ display: 'flex', gap: '2rem', margin: '1rem 0' }}>
              <div>
                <p className="muted" style={{ fontSize: '0.8rem' }}>Completion</p>
                <p style={{ fontWeight: 700, fontSize: '1.2rem' }}>{Number(profile.lessonCompletionRate ?? 0).toFixed(0)}%</p>
              </div>
              <div>
                <p className="muted" style={{ fontSize: '0.8rem' }}>Class Rank</p>
                <p style={{ fontWeight: 700, fontSize: '1.2rem' }}>#{profile.leaderboardRank ?? "—"}</p>
              </div>
            </div>
            {profile.teacherNotes && <p className="card" style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)' }}>{profile.teacherNotes}</p>}
            
            <h5 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Historical Assessment Data</h5>
            <table className="table">
              <thead>
                <tr>
                  <th>Topic</th>
                  <th>Score</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {(profile.quizScores || []).map((z, i) => (
                  <tr key={`${z.quizTitle}-${i}-${z.completedAt}`}>
                    <td>{z.quizTitle}</td>
                    <td style={{ fontWeight: 600 }}>{z.score} / {z.maxScore}</td>
                    <td className="muted" style={{ fontSize: '0.85rem' }}>{fmtTime(z.completedAt)}</td>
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
