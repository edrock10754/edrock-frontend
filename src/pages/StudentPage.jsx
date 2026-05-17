import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import QuizModule from "../components/QuizModule";
import EditProfileModal from "../components/EditProfileModal";

export default function StudentPage({ token }) {
  const [dashboard, setDashboard] = useState(null);
  const [leaderboard, setLeaderboard] = useState(null);
  const [error, setError] = useState("");
  const [showEditProfile, setShowEditProfile] = useState(false);

  const refreshDashboard = useCallback(() => {
    api.studentDashboard(token).then(setDashboard).catch((e) => setError(e.message));
  }, [token]);

  useEffect(() => {
    refreshDashboard();
    api.studentLeaderboard(token).then(setLeaderboard).catch((e) => setError(e.message));
  }, [token, refreshDashboard]);

  const topRows = leaderboard?.entries || [];

  return (
    <div className="stack-spaced">
      {error && <p className="error">{error}</p>}

      {/* Edit Profile button */}
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button
          type="button"
          className="btn-outline"
          style={{ width: "auto", padding: "0.5rem 1.2rem" }}
          onClick={() => setShowEditProfile(true)}
        >
          ✏️ Edit Profile
        </button>
      </div>

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <EditProfileModal
          token={token}
          onClose={() => setShowEditProfile(false)}
          onSaved={() => {
            refreshDashboard();
          }}
        />
      )}
      
      <div className="kpi-grid">
        <div className="card kpi">
          <p className="muted">Lessons</p>
          <h3>{dashboard?.completedLessons ?? "0"}</h3>
        </div>
        <div className="card kpi">
          <p className="muted">Badges</p>
          <h3>{dashboard?.badgesEarned ?? "0"}</h3>
        </div>
        <div className="card kpi">
          <p className="muted">Class Rank</p>
          <h3>#{dashboard?.leaderboard?.rank ?? "-"}</h3>
        </div>
        <div className="card kpi">
          <p className="muted">Streak</p>
          <h3>7 Days</h3>
        </div>
      </div>

      <section className="card">
        <h2 className="display-serif-xs">Learning Missions</h2>
        <p className="muted">Your active curriculum and scheduled activities for today.</p>
        <table className="table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Mission Title</th>
            </tr>
          </thead>
          <tbody>
            {(dashboard?.todaySchedule || []).map((item, i) => (
              <tr key={`${item.title}-${i}`}>
                <td><span className="badge glow" style={{ fontSize: '0.65rem' }}>{item.type}</span></td>
                <td>
                  <span style={{ fontWeight: 600 }}>{item.title}</span>
                  {item.type === "QUIZ" && item.quizId != null && (
                    <div className="muted" style={{ fontSize: '0.8rem' }}>Available in Quiz module</div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <QuizModule token={token} onQuizFinished={refreshDashboard} />

      <section className="card">
        <h2 className="display-serif-xs">Global Leaderboard</h2>
        <p className="muted">Top performers in your cohort this semester.</p>
        <table className="table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Student</th>
              <th>Points</th>
            </tr>
          </thead>
          <tbody>
            {topRows.map((row, i) => (
              <tr key={`${row.firstName}-${i}`}>
                <td><span style={{ fontWeight: 800, color: i < 3 ? 'var(--accent-2)' : 'inherit' }}>{row.rank ?? i + 1}</span></td>
                <td>{row.firstName}</td>
                <td>{row.totalPoints} XP</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
