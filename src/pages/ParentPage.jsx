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

export default function ParentPage({ token }) {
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

  function clearDetail() {
    setDetail(null);
    setDetailFor(null);
  }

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
        <h3>Children overview</h3>
        <p className="muted">
          Quiz attempts your child submits from the student portal appear below when you open full progress for a learner.
        </p>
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
                  <button type="button" className="primary soft" onClick={() => loadProgress(child.childId, child.firstName)}>
                    Quiz &amp; skills detail
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(detail || loadingDetail) && (
        <div className="card parent-progress-detail">
          <div className="parent-detail-head">
            <h3>{detailFor} — progress</h3>
            <button type="button" className="btn-outline" onClick={clearDetail} disabled={loadingDetail}>
              Close
            </button>
          </div>
          {loadingDetail ? (
            <p className="muted">Loading…</p>
          ) : detail ? (
            <>
              <p className="muted">
                Leaderboard standing: #{detail.leaderboardRank} of {detail.classSize} in class cohort (weekly view).
              </p>
              <h4 className="subcard-title">Skills</h4>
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
              <h4 className="subcard-title">Quiz attempts (recent)</h4>
              {(detail.recentQuizAttempts || []).length === 0 ? (
                <p className="muted">No submitted quizzes yet. Once your learner completes quizzes in the portal, scores show here.</p>
              ) : (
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
                      <tr key={`${r.quizTitle}-${i}-${r.completedAt}`}>
                        <td>{r.quizTitle}</td>
                        <td>
                          {r.score} / {r.maxScore}
                        </td>
                        <td>{fmtTime(r.completedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <h4 className="subcard-title">Weekly quiz completions (trend)</h4>
              <table className="table">
                <thead>
                  <tr>
                    <th>Week starting</th>
                    <th>Quiz finishes</th>
                  </tr>
                </thead>
                <tbody>
                  {(detail.weeklyQuizTrend || []).map((w, i) => (
                    <tr key={`${w.label}-${i}`}>
                      <td>{w.label}</td>
                      <td>{w.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          ) : null}
        </div>
      )}
    </section>
  );
}
