import { useState } from "react";
import LoginForm from "./components/LoginForm";
import StudentPage from "./pages/StudentPage";
import TeacherPage from "./pages/TeacherPage";
import ParentPage from "./pages/ParentPage";
import PrincipalPage from "./pages/PrincipalPage";
import AdminPage from "./pages/AdminPage";

function RoleView({ session }) {
  const { accessToken, role, displayName } = session;
  return (
    <section className="dashboard-shell">
      <aside className="sidebar">
        <div className="brand">
          <p className="brand-kicker">Galaxy Learning World</p>
          <h2>EdRock Quest</h2>
        </div>
        <nav className="menu">
          <a className="menu-item active" href="#overview">
            Home Base
          </a>
          <a className="menu-item" href="#missions">
            Missions
          </a>
          <a className="menu-item" href="#achievements">
            Achievements
          </a>
          <a className="menu-item" href="#tools">
            Magic Tools
          </a>
        </nav>
      </aside>
      <div className="dashboard-main">
        <div className="hero card" id="overview">
          <div>
            <p className="muted">Welcome back</p>
            <h1>{displayName}</h1>
            <p className="muted">Role Portal: {role}</p>
          </div>
          <span className="badge glow">{role}</span>
        </div>
        <div className="role-view" id="missions">
          {role === "STUDENT" && <StudentPage token={accessToken} />}
          {role === "TEACHER" && <TeacherPage token={accessToken} />}
          {role === "PARENT" && <ParentPage token={accessToken} />}
          {role === "PRINCIPAL" && <PrincipalPage token={accessToken} />}
          {role === "ADMIN" && <AdminPage token={accessToken} />}
        </div>
        <div className="card" id="achievements">
          <h3>Achievements Zone</h3>
          <p className="muted">Track milestones, streaks, and growth badges here.</p>
        </div>
        <div className="card" id="tools">
          <h3>Magic Tools</h3>
          <p className="muted">Quick access tools and automations for each role.</p>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const [session, setSession] = useState(null);

  return (
    <main className="container app-bg">
      <div className="fx fx-1" />
      <div className="fx fx-2" />
      <div className="fx fx-3" />
      {!session ? (
        <LoginForm onLogin={setSession} />
      ) : (
        <>
          <button className="logout danger" onClick={() => setSession(null)}>
            Logout
          </button>
          <RoleView session={session} />
        </>
      )}
    </main>
  );
}
