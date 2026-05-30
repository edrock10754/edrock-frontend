import { useEffect, useState } from "react";
import { api } from "../api";

export default function PrincipalPage({ token, section = "learning" }) {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.principalDashboard(token).then(setDashboard).catch((e) => setError(e.message));
  }, [token]);

  const kpiBlock = (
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
  );

  const teacherTable = (
    <div className="card">
      <h3 className="display-serif-xs">Teacher overview</h3>
      <div className="table-wrap">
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
    </div>
  );

  const studentTable = (
    <div className="card">
      <h3 className="display-serif-xs">Student overview</h3>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Classes</th>
              <th>Avg Quiz %</th>
              <th>Lessons done</th>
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
    </div>
  );

  if (section === "overview") {
    return (
      <div className="stack portal-screen">
        {error && <p className="error">{error}</p>}
        {kpiBlock}
      </div>
    );
  }

  if (section === "progress") {
    return (
      <div className="stack portal-screen">
        {error && <p className="error">{error}</p>}
        {studentTable}
      </div>
    );
  }

  return (
    <div className="stack portal-screen">
      {error && <p className="error">{error}</p>}
      {teacherTable}
    </div>
  );
}
