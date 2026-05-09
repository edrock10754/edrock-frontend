import { useEffect, useState } from "react";
import { api } from "../api";

export default function ParentPage({ token }) {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.parentDashboard(token).then(setDashboard).catch((e) => setError(e.message));
  }, [token]);

  return (
    <section className="stack">
      {error && <p className="error">{error}</p>}
      <div className="kpi-grid">
        <div className="card kpi">
          <p className="muted">Children Linked</p>
          <h3>{dashboard?.children?.length ?? "-"}</h3>
        </div>
        <div className="card kpi">
          <p className="muted">Recent Alerts</p>
          <h3>{dashboard?.alerts?.length ?? "-"}</h3>
        </div>
      </div>

      <div className="card">
        <h3>Children Progress</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Quizzes This Week</th>
              <th>Strong Skills</th>
              <th>Message</th>
            </tr>
          </thead>
          <tbody>
            {(dashboard?.children || []).map((child) => (
              <tr key={child.childId}>
                <td>{child.firstName}</td>
                <td>{child.quizzesThisWeek}</td>
                <td>{child.skillsMasteredApprox}</td>
                <td>{child.encouragement}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
