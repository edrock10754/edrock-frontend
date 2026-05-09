import { useEffect, useState } from "react";
import { api } from "../api";

export default function PrincipalPage({ token }) {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.principalDashboard(token).then(setDashboard).catch((e) => setError(e.message));
  }, [token]);

  return (
    <section className="stack">
      {error && <p className="error">{error}</p>}
      <div className="kpi-grid">
        <div className="card kpi">
          <p className="muted">School</p>
          <h3>{dashboard?.schoolName || "-"}</h3>
        </div>
        <div className="card kpi">
          <p className="muted">Teachers</p>
          <h3>{dashboard?.teachers?.length ?? "-"}</h3>
        </div>
        <div className="card kpi">
          <p className="muted">Students</p>
          <h3>{dashboard?.students?.length ?? "-"}</h3>
        </div>
      </div>

      <div className="card">
        <h3>Teacher Performance</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Teacher</th>
              <th>Classes</th>
              <th>Students</th>
              <th>Avg Quiz %</th>
            </tr>
          </thead>
          <tbody>
            {(dashboard?.teachers || []).map((t) => (
              <tr key={t.teacherId}>
                <td>{t.teacherName}</td>
                <td>{t.totalClasses}</td>
                <td>{t.totalStudents}</td>
                <td>{Number(t.avgQuizPercent || 0).toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Student Performance</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Classes</th>
              <th>Avg Quiz %</th>
              <th>Completed Lessons</th>
            </tr>
          </thead>
          <tbody>
            {(dashboard?.students || []).map((s) => (
              <tr key={s.studentId}>
                <td>{s.studentName}</td>
                <td>{s.classesEnrolled}</td>
                <td>{Number(s.avgQuizPercent || 0).toFixed(1)}</td>
                <td>{s.lessonsCompleted}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
