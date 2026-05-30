import { useEffect, useState } from "react";
import LoginForm from "./components/LoginForm";
import StudentPage from "./pages/StudentPage";
import TeacherPage from "./pages/TeacherPage";
import ParentPage from "./pages/ParentPage";
import PrincipalPage from "./pages/PrincipalPage";
import AdminPage from "./pages/AdminPage";
import SchoolMonogram from "./components/SchoolMonogram";
import PortalResources from "./components/portal/PortalResources";
import { FloatingBlobs } from "./components/DecorativeGraphics";
import { getPortalSections } from "./config/portalNav";

const ROLE_EMOJI = {
  STUDENT: "🎒",
  TEACHER: "📋",
  PARENT: "👨‍👩‍👧",
  PRINCIPAL: "🏫",
  ADMIN: "⚙️",
};

function RolePage({ role, token, section }) {
  switch (role) {
    case "STUDENT":
      return <StudentPage token={token} section={section} />;
    case "TEACHER":
      return <TeacherPage token={token} section={section} />;
    case "PARENT":
      return <ParentPage token={token} section={section} />;
    case "PRINCIPAL":
      return <PrincipalPage token={token} section={section} />;
    case "ADMIN":
      return <AdminPage token={token} section={section} />;
    default:
      return null;
  }
}

function RoleView({ session, onSignOut }) {
  const { accessToken, role, displayName } = session;
  const [activeSection, setActiveSection] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const sections = getPortalSections(role);
  const currentNav = sections.find((s) => s.id === activeSection) || sections[0];

  useEffect(() => {
    function onResize() {
      if (window.innerWidth > 900) setSidebarOpen(false);
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  function goToSection(sectionId) {
    setActiveSection(sectionId);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderScreen() {
    if (activeSection === "overview") {
      return (
        <div className="portal-screen">
          <div className="hero card hero--portal">
            <div className="hero--portal-text">
              <p className="muted hero-eyebrow">Welcome back</p>
              <h1 className="display-serif">{displayName}</h1>
              <p className="muted">
                {ROLE_EMOJI[role] || "✨"} {role.replace("_", " ")} workspace — ready to learn!
              </p>
            </div>
            <span className="badge glow">{role}</span>
          </div>
          <RolePage role={role} token={accessToken} section="overview" />
        </div>
      );
    }
    if (activeSection === "resources") {
      return <PortalResources role={role} />;
    }
    return <RolePage role={role} token={accessToken} section={activeSection} />;
  }

  return (
    <div className="portal-app">
      <header className="portal-app-header">
        <button
          type="button"
          className="sidebar-toggle"
          aria-label="Open menu"
          onClick={() => setSidebarOpen(true)}
        >
          ☰
        </button>
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <span className="breadcrumb-muted">Portal</span>
          <span className="breadcrumb-sep" aria-hidden="true">
            /
          </span>
          <span className="breadcrumb-current">{currentNav.label}</span>
        </nav>
        <div className="portal-app-header-actions">
          <span className="muted portal-global-muted">🔒 Secure session</span>
          <button type="button" className="btn-signout" onClick={onSignOut}>
            Sign out
          </button>
        </div>
      </header>

      <div className="dashboard-shell">
        <div
          className={`sidebar-backdrop ${sidebarOpen ? "is-visible" : ""}`}
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
        <aside className={`sidebar ${sidebarOpen ? "is-open" : ""}`}>
          <div className="brand brand--sidebar">
            <SchoolMonogram />
            <div className="brand-text">
              <p className="brand-kicker">EdRock Academy</p>
              <h2 className="school-wordmark">Learning Hub</h2>
            </div>
          </div>
          <p className="nav-section-label">Explore</p>
          <nav className="menu" aria-label="Main sections">
            {sections.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`menu-item${activeSection === item.id ? " active" : ""}`}
                onClick={() => goToSection(item.id)}
                aria-current={activeSection === item.id ? "page" : undefined}
              >
                {item.icon} {item.label}
              </button>
            ))}
          </nav>
          <div className="sidebar-foot">
            <p className="sidebar-foot-quote">Learn · Grow · Shine ✨</p>
          </div>
        </aside>

        <main className="portal-column">
          <div className="dashboard-main" key={activeSection}>
            {renderScreen()}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(null);

  useEffect(() => {
    document.documentElement.dataset.layout = session ? "portal" : "public";
    return () => delete document.documentElement.dataset.layout;
  }, [session]);

  if (!session) {
    return (
      <>
        <FloatingBlobs />
        <main className="shell shell--public">
          <LoginForm onLogin={setSession} />
        </main>
      </>
    );
  }

  return (
    <>
      <FloatingBlobs />
      <RoleView session={session} onSignOut={() => setSession(null)} />
    </>
  );
}
