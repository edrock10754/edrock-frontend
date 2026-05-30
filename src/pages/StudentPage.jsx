import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import QuizModule from "../components/QuizModule";
import EditProfileModal from "../components/EditProfileModal";
import SubjectExplorer from "../components/student/SubjectExplorer";
import ProgressRing from "../components/ProgressRing";
import { getSubjectProgress } from "../utils/learningProgress";
import { KpiIcon } from "../components/DecorativeGraphics";

const MISSION_ICONS = { LESSON: "📖", QUIZ: "✏️", DEFAULT: "🎯" };

const SUBJECT_META = {
  "public speaking": { icon: "🎤", accent: "blue" },
  communication: { icon: "💬", accent: "blue" },
  math: { icon: "🔢", accent: "purple" },
  mathematics: { icon: "🔢", accent: "purple" },
  science: { icon: "🔬", accent: "green" },
  english: { icon: "📖", accent: "coral" },
  reading: { icon: "📚", accent: "coral" },
  writing: { icon: "✍️", accent: "yellow" },
  history: { icon: "🏛️", accent: "coral" },
  geography: { icon: "🌍", accent: "green" },
  art: { icon: "🎨", accent: "purple" },
  music: { icon: "🎵", accent: "blue" },
  coding: { icon: "💻", accent: "blue" },
  technology: { icon: "💻", accent: "blue" },
  "general knowledge": { icon: "🧠", accent: "yellow" },
  leadership: { icon: "⭐", accent: "yellow" },
};

const DEFAULT_SUBJECTS = ["Public Speaking", "Mathematics", "Science", "English", "Art", "Coding"];

function subjectMeta(name) {
  return SUBJECT_META[(name || "").trim().toLowerCase()] || { icon: "📘", accent: "blue" };
}

export default function StudentPage({ token, section = "learning" }) {
  const [dashboard, setDashboard] = useState(null);
  const [leaderboard, setLeaderboard] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [error, setError] = useState("");
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(null);

  const refreshDashboard = useCallback(() => {
    api.studentDashboard(token).then(setDashboard).catch((e) => setError(e.message));
  }, [token]);

  const openSubject = useCallback((name) => {
    setSelectedSubject(name);
    window.history.pushState({ edrockSubject: name }, "");
  }, []);

  const closeSubject = useCallback(() => {
    window.history.back();
  }, []);

  useEffect(() => {
    function onPop() {
      setSelectedSubject(null);
    }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    refreshDashboard();
    if (section === "progress" || section === "overview") {
      api.studentLeaderboard(token).then(setLeaderboard).catch((e) => setError(e.message));
    }
    if (section === "learning" || section === "quizzes") {
      api.studentQuizzes(token).then((rows) => setQuizzes(rows || [])).catch((e) => setError(e.message));
    }
  }, [token, refreshDashboard, section]);

  const topRows = leaderboard?.entries || [];
  const skills = dashboard?.skills || [];

  const subjects = (() => {
    const seen = new Set();
    const list = [];
    [...quizzes.map((q) => q.subject).filter(Boolean), ...DEFAULT_SUBJECTS].forEach((name) => {
      const key = name.trim().toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(name);
      }
    });
    return list;
  })();

  const quizCountFor = (name) =>
    quizzes.filter((q) => (q.subject || "").trim().toLowerCase() === name.trim().toLowerCase()).length;

  const upcomingQuizzes = quizzes.filter((q) => q.bestScore == null);

  const kpiGrid = (
    <div className="kpi-grid student-overview-kpi-grid">
      <div className="card kpi">
        <KpiIcon type="lessons" />
        <p className="muted">Lessons done</p>
        <h3>{dashboard?.completedLessons ?? "0"}</h3>
      </div>
      <div className="card kpi">
        <KpiIcon type="badges" />
        <p className="muted">Badges</p>
        <h3>{dashboard?.badgesEarned ?? "0"}</h3>
      </div>
      <div className="card kpi">
        <KpiIcon type="rank" />
        <p className="muted">Class rank</p>
        <h3>#{dashboard?.leaderboard?.rank ?? "—"}</h3>
      </div>
      <div className="card kpi">
        <KpiIcon type="streak" />
        <p className="muted">Streak</p>
        <h3>7 days 🔥</h3>
      </div>
    </div>
  );

  const todayMissions = (
    <section className="card">
      <h2 className="display-serif-xs">Today&apos;s missions</h2>
      <div className="mission-list">
        {(dashboard?.todaySchedule || []).length === 0 ? (
          <p className="muted">No missions scheduled today.</p>
        ) : (
          (dashboard?.todaySchedule || []).map((item, i) => (
            <article className="mission-card" key={`${item.title}-${i}`}>
              <span className="mission-icon">{MISSION_ICONS[item.type] || MISSION_ICONS.DEFAULT}</span>
              <div>
                <span className={`chip ${item.type === "QUIZ" ? "chip--quiz" : "chip--lesson"}`}>{item.type}</span>
                <p className="mission-title">{item.title}</p>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );

  if (section === "overview") {
    return (
      <div className="stack-spaced portal-screen">
        {error && <p className="error">{error}</p>}
        {kpiGrid}
        {todayMissions}
        <p className="muted">{dashboard?.tagline || "Start your learning journey today."}</p>
      </div>
    );
  }

  if (section === "learning") {
    if (selectedSubject) {
      return <SubjectExplorer subject={selectedSubject} icon={subjectMeta(selectedSubject).icon} onBack={closeSubject} />;
    }
    return (
      <div className="stack-spaced portal-screen">
        {error && <p className="error">{error}</p>}
        <div className="section-header">
          <div>
            <h2 className="display-serif-xs">Learning</h2>
            <p className="muted">Explore your subjects and keep building skills.</p>
          </div>
          <button type="button" className="btn-outline btn-inline" onClick={() => setShowEditProfile(true)}>
            Edit profile
          </button>
        </div>
        {showEditProfile && (
          <EditProfileModal token={token} onClose={() => setShowEditProfile(false)} onSaved={refreshDashboard} />
        )}
        <section className="subjects-panel">
          <div className="subject-grid subject-grid--fixed">
            {subjects.map((name) => {
              const meta = subjectMeta(name);
              const pct = getSubjectProgress(name);
              return (
                <button
                  type="button"
                  className={`subject-tile subject-tile--${meta.accent}`}
                  key={name}
                  onClick={() => openSubject(name)}
                >
                  <span className="subject-tile-top">
                    <span className="subject-tile-icon" aria-hidden="true">
                      {meta.icon}
                    </span>
                    <ProgressRing value={pct} />
                  </span>
                  <span className="subject-tile-name">{name}</span>
                  <span className="subject-tile-meta">{pct > 0 ? `${pct}% complete` : "Start learning"}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  if (section === "quizzes") {
    return (
      <div className="stack-spaced portal-screen">
        {error && <p className="error">{error}</p>}
        <div className="section-header">
          <div>
            <h2 className="display-serif-xs">Quizzes</h2>
            <p className="muted">Take quizzes by subject and see what&apos;s coming up next.</p>
          </div>
        </div>

        <section className="card">
          <h3 className="display-serif-xs">📅 Upcoming quizzes</h3>
          <p className="muted">Quizzes you haven&apos;t completed yet.</p>
          {upcomingQuizzes.length === 0 ? (
            <p className="muted">You&apos;re all caught up — no pending quizzes right now! 🎉</p>
          ) : (
            <div className="subject-grid">
              {upcomingQuizzes.map((q) => {
                const meta = subjectMeta(q.subject);
                return (
                  <article className={`subject-tile subject-tile--${meta.accent}`} key={q.quizId}>
                    <span className="subject-tile-icon" aria-hidden="true">
                      {meta.icon}
                    </span>
                    <span className="chip chip--quiz">{q.subject || "General"}</span>
                    <span className="subject-tile-name">{q.title}</span>
                    <span className="subject-tile-meta">{q.questionCount} questions</span>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <QuizModule token={token} onQuizFinished={refreshDashboard} />
      </div>
    );
  }

  if (section === "progress") {
    return (
      <div className="stack-spaced portal-screen">
        {error && <p className="error">{error}</p>}
        <div>
          <h2 className="display-serif-xs">Your progress</h2>
          <p className="muted">Skills and class standing.</p>
        </div>
        {skills.length > 0 && (
          <section className="card">
            <h3 className="display-serif-xs">Your superpowers</h3>
            <div className="skill-list">
              {skills.map((s, i) => (
                <div className="skill-row" key={`${s.skill}-${i}`}>
                  <div className="skill-row-header">
                    <span>{s.skill}</span>
                    <span>{s.percentComplete}%</span>
                  </div>
                  <div className="skill-bar">
                    <div className="skill-bar-fill" style={{ width: `${s.percentComplete}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
        <section className="card">
          <h3 className="display-serif-xs">Class leaderboard</h3>
          <p className="muted">{leaderboard?.message || "See how you compare with classmates."}</p>
          <div className="table-wrap">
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
                    <td>
                      <span className={`table-rank ${i < 3 ? "table-rank--top" : ""}`}>{row.rank ?? i + 1}</span>
                    </td>
                    <td>{row.firstName}</td>
                    <td>
                      <strong>{row.totalPoints}</strong> XP
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  return null;
}
