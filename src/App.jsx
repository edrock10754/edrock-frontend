import { useEffect, useState } from "react";
import LoginForm from "./components/LoginForm";
import StudentPage from "./pages/StudentPage";
import TeacherPage from "./pages/TeacherPage";
import ParentPage from "./pages/ParentPage";
import PrincipalPage from "./pages/PrincipalPage";
import AdminPage from "./pages/AdminPage";
import SchoolMonogram from "./components/SchoolMonogram";

function RoleView({ session }) {
  const { accessToken, role, displayName } = session;
  return (
    <section className="dashboard-shell portal-frame">
      <aside className="sidebar sidebar--elevated">
        <div className="brand brand--sidebar">
          <SchoolMonogram />
          <div className="brand-text">
            <p className="brand-kicker">EdRock Academy</p>
            <h2 className="school-wordmark">Portal</h2>
          </div>
        </div>
        <p className="nav-section-label">Navigate</p>
        <nav className="menu" aria-label="Main sections">
          <a className="menu-item active" href="#overview">
            Overview
          </a>
          <a className="menu-item" href="#missions">
            Learning
          </a>
          <a className="menu-item" href="#achievements">
            Progress
          </a>
          <a className="menu-item" href="#tools">
            Resources
          </a>
        </nav>
        <div className="sidebar-foot">
          <p className="sidebar-foot-quote">Integrity · Inquiry · Inclusion</p>
        </div>
      </aside>
      <div className="portal-column">
        <header className="portal-topbar">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <span className="breadcrumb-muted">Portal</span>
            <span className="breadcrumb-sep" aria-hidden="true">
              /
            </span>
            <span className="breadcrumb-current">Overview</span>
          </nav>
        </header>
        <div className="dashboard-main">
          <div className="hero card hero--portal" id="overview">
            <div>
              <p className="muted hero-eyebrow">Welcome back</p>
              <h1 className="display-serif">{displayName}</h1>
              <p className="muted">Signed in · {role.replace("_", " ")} workspace</p>
            </div>
            <span className="badge glow">{role}</span>
          </div>
          <div className="role-view stack-spaced" id="missions">
            {role === "STUDENT" && <StudentPage token={accessToken} />}
            {role === "TEACHER" && <TeacherPage token={accessToken} />}
            {role === "PARENT" && <ParentPage token={accessToken} />}
            {role === "PRINCIPAL" && <PrincipalPage token={accessToken} />}
            {role === "ADMIN" && <AdminPage token={accessToken} />}
          </div>
          <div className="card card--muted" id="achievements">
            <h3 className="display-serif-xs">Progress &amp; recognition</h3>
            <p className="muted">Milestones, streaks, and growth indicators for your learner profile.</p>
          </div>
          <div className="card card--muted" id="tools">
            <h3 className="display-serif-xs">Resources &amp; tools</h3>
            <p className="muted">Downloads, integrations, and day-to-day workflows for your role.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const [session, setSession] = useState(null);

  useEffect(() => {
    document.documentElement.dataset.layout = session ? "portal" : "public";
    return () => delete document.documentElement.dataset.layout;
  }, [session]);

  return (
    <main className={`shell ${session ? "shell--portal" : "shell--public"}`}>
      {!session ? (
        <LoginForm onLogin={setSession} />
      ) : (
        <>
          <div className="portal-global-bar">
            <span className="muted">Secure session</span>
            <button type="button" className="btn-signout" onClick={() => setSession(null)}>
              Sign out
            </button>
          </div>
          <RoleView session={session} />
        </>
      )}
    </main>
  );
}
