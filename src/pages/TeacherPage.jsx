import { useState } from "react";
import { api } from "../api";

export default function TeacherPage({ token }) {
  const [dashboard, setDashboard] = useState(null);
  const [classId, setClassId] = useState("");
  const [students, setStudents] = useState(null);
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
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <section className="stack">
      {error && <p className="error">{error}</p>}
      <div className="card toolbar">
        <h3>Teacher Performance Console</h3>
        <div className="row">
          <button className="primary" onClick={loadDashboard}>
            Load Dashboard
          </button>
          <input placeholder="Class ID" value={classId} onChange={(e) => setClassId(e.target.value)} />
          <button onClick={loadClassStudents}>Load Class Students</button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="card kpi">
          <p className="muted">Total Classes</p>
          <h3>{dashboard?.classes?.length ?? "-"}</h3>
        </div>
        <div className="card kpi">
          <p className="muted">Active Alerts</p>
          <h3>{dashboard?.alerts?.length ?? "-"}</h3>
        </div>
      </div>

      <div className="card">
        <h3>Class Overview</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Class</th>
              <th>School ID</th>
              <th>Students</th>
            </tr>
          </thead>
          <tbody>
            {(dashboard?.classes || []).map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.schoolId}</td>
                <td>{c.studentCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Class Students</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Heat</th>
              <th>Avg Quiz %</th>
              <th>Missed Lessons</th>
            </tr>
          </thead>
          <tbody>
            {(students?.students || []).map((s) => (
              <tr key={s.id}>
                <td>{s.firstName}</td>
                <td>{s.heatStatus}</td>
                <td>{Number(s.avgQuizPercent || 0).toFixed(1)}</td>
                <td>{s.missedLessons}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
