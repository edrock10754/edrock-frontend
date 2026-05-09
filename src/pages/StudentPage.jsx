import { useEffect, useState } from "react";
import { api } from "../api";

export default function StudentPage({ token }) {
  const [dashboard, setDashboard] = useState(null);
  const [leaderboard, setLeaderboard] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.studentDashboard(token).then(setDashboard).catch((e) => setError(e.message));
    api.studentLeaderboard(token).then(setLeaderboard).catch((e) => setError(e.message));
  }, [token]);

  const topRows = leaderboard?.entries || [];

  return (
    <section className="stack">
      {error && <p className="error">{error}</p>}
      <div className="kpi-grid">
        <div className="card kpi">
          <p className="muted">Completed Lessons</p>
          <h3>{dashboard?.completedLessons ?? "-"}</h3>
        </div>
        <div className="card kpi">
          <p className="muted">Badges</p>
          <h3>{dashboard?.badgesEarned ?? "-"}</h3>
        </div>
        <div className="card kpi">
          <p className="muted">Class Rank</p>
          <h3>{dashboard?.leaderboard?.rank ?? "-"}</h3>
        </div>
        <div className="card kpi">
          <p className="muted">Motivation</p>
          <h3>{dashboard?.leaderboard?.encouragement || "-"}</h3>
        </div>
      </div>

      <div className="card">
        <h3>Today's Adventure Plan</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Title</th>
            </tr>
          </thead>
          <tbody>
            {(dashboard?.todaySchedule || []).map((item, i) => (
              <tr key={`${item.title}-${i}`}>
                <td>{item.type}</td>
                <td>{item.title}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Champions Leaderboard</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Name</th>
              <th>Points</th>
            </tr>
          </thead>
          <tbody>
            {topRows.map((row, i) => (
              <tr key={`${row.firstName}-${i}`}>
                <td>{row.rank ?? i + 1}</td>
                <td>{row.firstName}</td>
                <td>{row.totalPoints}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
