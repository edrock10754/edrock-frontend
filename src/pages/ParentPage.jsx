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

export default function ParentPage({ token, section = "learning" }) {
  const [dashboard, setDashboard] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailFor, setDetailFor] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.parentDashboard(token).then(setDashboard).catch((e) => setError(e.message));
  }, [token]);

  async function loadProgress(childId, firstName) {
    setLoadingDetail(true);
    setDetailFor(firstName || `Child ${childId}`);
    setError("");
    try {
      const data = await api.parentChildProgress(token, childId);
      setDetail(data);
    } catch (e) {
      setError(e.message);
      setDetail(null);
    } finally {
      setLoadingDetail(false);
    }
  }

  const kpiBlock = (
    <div className="kpi-grid">
      <div className="card kpi">
        <p className="muted">Children linked</p>
        <h3>{dashboard?.children?.length ?? "-"}</h3>
      </div>
      <div className="card kpi">
        <p className="muted">Recent alerts</p>
        <h3>{dashboard?.alerts?.length ?? "-"}</h3>
      </div>
    </div>
  );

  const detailBlock = (detail || loadingDetail) && (
    <div className="card parent-progress-detail">
      <div className="parent-detail-head">
        <h3>{detailFor} — progress</h3>
        <button type="button" className="btn-outline btn-inline" onClick={() => { setDetail(null); setDetailFor(null); }} disabled={loadingDetail}>
          Close
        </button>
      </div>
      {loadingDetail ? (
        <p className="muted">Loading…</p>
      ) : detail ? (
        <>
          <p className="muted">
            Leaderboard: #{detail.leaderboardRank} of {detail.classSize} in class.
          </p>
          <h4 className="subcard-title">Skills</h4>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Skill</th>
                  <th>Progress %</th>
                </tr>
              </thead>
              <tbody>
                {(detail.skills || []).map((s, i) => (
                  <tr key={`${s.skill}-${i}`}>
                    <td>{s.skill}</td>
                    <td>{s.percentComplete}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h4 className="subcard-title">Recent quizzes</h4>
          {(detail.recentQuizAttempts || []).length === 0 ? (
            <p className="muted">No quiz attempts yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Quiz</th>
                    <th>Score</th>
                    <th>Completed</th>
                  </tr>
                </thead>
                <tbody>
                  {(detail.recentQuizAttempts || []).map((r, i) => (
                    <tr key={`${r.quizTitle}-${i}`}>
                      <td>{r.quizTitle}</td>
                      <td>
                        {r.score} / {r.maxScore}
                      </td>
                      <td>{fmtTime(r.completedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : null}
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
        <div>
          <h2 className="display-serif-xs">Child progress</h2>
          <p className="muted">Select a child on Learning, or pick one below.</p>
        </div>
        <div className="card">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {(dashboard?.children || []).map((child) => (
                  <tr key={child.childId}>
                    <td>{child.firstName}</td>
                    <td>
                      <button type="button" className="primary soft btn-inline" onClick={() => loadProgress(child.childId, child.firstName)}>
                        View progress
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        {detailBlock}
      </div>
    );
  }

  return (
    <div className="stack portal-screen">
      {error && <p className="error">{error}</p>}
      <div className="card">
        <h3 className="display-serif-xs">Your children</h3>
        <p className="muted">Open Progress for skills and quiz history.</p>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Quizzes this week</th>
                <th>Strong skills</th>
                <th>Message</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {(dashboard?.children || []).map((child) => (
                <tr key={child.childId}>
                  <td>{child.firstName}</td>
                  <td>{child.quizzesThisWeek}</td>
                  <td>{child.skillsMasteredApprox}</td>
                  <td>{child.encouragement}</td>
                  <td>
                    <button type="button" className="primary soft btn-inline" onClick={() => loadProgress(child.childId, child.firstName)}>
                      View progress
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
