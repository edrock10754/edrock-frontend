import { useEffect, useState } from "react";
import { api } from "../api";
import SchoolMonogram from "./SchoolMonogram";
import { FeatureTileIcon, LoginHeroIllustration } from "./DecorativeGraphics";

const ROLE_CONFIG = {
  STUDENT: {
    label: "Student",
    icon: "🎒",
    eyebrow: "Learn & Play",
    title: "Welcome back, superstar learner!",
    message: "Jump into lessons, quizzes, and badges made just for you."
  },
  PARENT: {
    label: "Parent / guardian",
    icon: "👨‍👩‍👧",
    eyebrow: "Family Hub",
    title: "Stay close to your child's progress",
    message: "Check milestones, attendance, and school updates in one place."
  },
  TEACHER: {
    label: "Teacher",
    icon: "🧑‍🏫",
    eyebrow: "Classroom Console",
    title: "Ready to guide today's class?",
    message: "Manage rosters, monitor progress, and support every learner."
  },
  PRINCIPAL: {
    label: "Principal",
    icon: "🏫",
    eyebrow: "Leadership View",
    title: "School insights at your fingertips",
    message: "Track teacher and student performance across your campus."
  },
  ADMIN: {
    label: "Administrator",
    icon: "⚙️",
    eyebrow: "Platform Admin",
    title: "Secure system administration",
    message: "Manage schools, users, classes, and platform-level settings."
  }
};

const ROLE_ORDER = ["STUDENT", "PARENT", "TEACHER", "PRINCIPAL", "ADMIN"];

export default function LoginForm({ onLogin }) {
  const [login, setLogin] = useState("student1");
  const [password, setPassword] = useState("password");
  const [expectedRole, setExpectedRole] = useState("STUDENT");
  const [schoolName, setSchoolName] = useState("EdRock Demo School");
  const [schoolHints, setSchoolHints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const activeRole = ROLE_CONFIG[expectedRole];
  const roleThemeClass = `role-theme--${expectedRole.toLowerCase()}`;

  useEffect(() => {
    let ignore = false;
    api.schoolSuggestions(schoolName)
      .then((data) => {
        if (!ignore) setSchoolHints(data || []);
      })
      .catch(() => {
        if (!ignore) setSchoolHints([]);
      });
    return () => {
      ignore = true;
    };
  }, [schoolName]);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const payload = { login, password, expectedRole, schoolName: expectedRole === "ADMIN" ? null : schoolName };
      const tokenResponse = await api.login(payload);
      onLogin(tokenResponse);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="public-page">
      <header className="site-header">
        <div className="shell">
          <div className="brand">
            <SchoolMonogram />
            <div className="brand-text">
              <p className="brand-kicker">EdRock Academy</p>
              <p className="masthead-wordmark">Learning Hub for Kids</p>
            </div>
          </div>
        </div>
      </header>

      <div className="login-stage">
        <section className="login-grid">
          <div className="login-hero-stack">
            <LoginHeroIllustration />
            <div className="login-left">
              <p className="brand-kicker">🌟 Learn &amp; play</p>
              <h1 className="display-serif">Your colorful classroom, anywhere!</h1>
              <p className="muted lead">
                Quizzes, lessons, badges, and leaderboards — made for curious kids, caring families, and awesome
                teachers.
              </p>
            </div>
            <div className="bento-row" aria-label="Why families love EdRock">
              <article className="feature-tile">
                <FeatureTileIcon variant="learn" />
                <p className="bento-stat">Fun lessons</p>
                <p className="bento-caption">Videos, activities, and missions that feel like a game.</p>
              </article>
              <article className="feature-tile">
                <FeatureTileIcon variant="grow" />
                <p className="bento-stat">Grow skills</p>
                <p className="bento-caption">Track speaking, leadership, and more with cheerful progress bars.</p>
              </article>
              <article className="feature-tile">
                <FeatureTileIcon variant="fun" />
                <p className="bento-stat">Earn badges</p>
                <p className="bento-caption">Celebrate wins on the leaderboard with your class.</p>
              </article>
            </div>
          </div>

          <form onSubmit={submit} className={`card login-card login-card-panel ${roleThemeClass}`}>
            <p className="panel-eyebrow">
              {activeRole.icon} {activeRole.eyebrow}
            </p>
            <h2 className="display-serif-xs panel-title role-title">{activeRole.title}</h2>
            <p className="muted login-hint role-login-message">{activeRole.message}</p>

            <div className="profile-selector-grid" aria-label="Choose your profile">
              {ROLE_ORDER.map((role) => {
                const option = ROLE_CONFIG[role];
                const selected = role === expectedRole;
                return (
                  <button
                    key={role}
                    type="button"
                    className={`profile-option ${selected ? "is-active" : ""}`}
                    onClick={() => setExpectedRole(role)}
                    aria-pressed={selected}
                  >
                    <span className="profile-option-icon" aria-hidden="true">
                      {option.icon}
                    </span>
                    <span className="profile-option-label">{option.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="role-banner">
              <span className="role-banner-label">Selected portal</span>
              <span className="role-banner-value">{activeRole.label}</span>
            </div>

            <label>Username / email</label>
            <input value={login} onChange={(e) => setLogin(e.target.value)} autoComplete="username" />
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            <div className={`school-field-slot ${expectedRole === "ADMIN" ? "is-hidden" : ""}`}>
              <label htmlFor="school-name">School name</label>
              <input
                id="school-name"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                list="school-hints"
                autoComplete="organization"
                disabled={expectedRole === "ADMIN"}
              />
            </div>
            <datalist id="school-hints">
              {schoolHints.map((s) => (
                <option key={s.schoolId} value={s.schoolName} />
              ))}
            </datalist>
            {error && <p className="error">{error}</p>}
            <button className="primary" disabled={loading} type="submit">
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </section>
      </div>

      <footer className="site-footer">
        <p>&copy; {new Date().getFullYear()} EdRock Academy. Portal access is monitored under school acceptable-use policy.</p>
      </footer>
    </div>
  );
}
