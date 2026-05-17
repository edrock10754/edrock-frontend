import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import SchoolMonogram from "./SchoolMonogram";

const ROLE_LABELS = {
  STUDENT: "Student",
  TEACHER: "Teacher",
  PRINCIPAL: "Principal",
  PARENT: "Parent / guardian",
  ADMIN: "Administrator"
};

const STEP = {
  STUDENT: "student",
  ALUMNI: "alumni",
  ALUMNI_INFO: "alumni_info",
  PARENT: "parent",
  STAFF: "staff",
  ADMIN_GATE: "admin_gate",
  MANUAL: "manual"
};

export default function LoginForm({ onLogin }) {
  const [login, setLogin] = useState("student1");
  const [password, setPassword] = useState("password");
  const [expectedRole, setExpectedRole] = useState("STUDENT");
  const [schoolName, setSchoolName] = useState("EdRock Demo School");
  const [schoolHints, setSchoolHints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [phase, setPhase] = useState("persona");
  const [stepStack, setStepStack] = useState(() => [STEP.STUDENT]);
  const [alumniPath, setAlumniPath] = useState(false);

  const activeStep = stepStack[stepStack.length - 1];

  const finalizeRole = useCallback((role, { fromAlumni = false } = {}) => {
    setExpectedRole(role);
    setAlumniPath(fromAlumni);
    setPhase("credentials");
  }, []);

  const goBack = useCallback(() => {
    setStepStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  }, []);

  const reopenPersona = useCallback(() => {
    setError("");
    setStepStack([STEP.STUDENT]);
    setAlumniPath(false);
    setPhase("persona");
  }, []);

  useEffect(() => {
    function onKey(e) {
      if (phase !== "persona" || e.key !== "Escape") return;
      if (stepStack.length > 1) {
        e.preventDefault();
        goBack();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, stepStack.length, goBack]);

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

  function renderPersonaBody() {
    switch (activeStep) {
      case STEP.STUDENT:
        return (
          <>
            <h2 id="persona-title" className="modal-title">
              Are you a current student?
            </h2>
            <p className="modal-subtitle">Enrolled today at a school that uses this portal.</p>
            <div className="modal-actions-split">
              <button type="button" className="primary" onClick={() => finalizeRole("STUDENT")}>
                Yes, I&apos;m a student
              </button>
              <button type="button" className="btn-outline" onClick={() => setStepStack((s) => [...s, STEP.ALUMNI])}>
                No
              </button>
            </div>
          </>
        );
      case STEP.ALUMNI:
        return (
          <>
            <h2 id="persona-title" className="modal-title">
              Are you alumni?
            </h2>
            <p className="modal-subtitle">You formerly attended a school connected to this platform.</p>
            <div className="modal-actions-split">
              <button type="button" className="primary" onClick={() => setStepStack((s) => [...s, STEP.ALUMNI_INFO])}>
                Yes, alumni
              </button>
              <button type="button" className="btn-outline" onClick={() => setStepStack((s) => [...s, STEP.PARENT])}>
                No
              </button>
            </div>
          </>
        );
      case STEP.ALUMNI_INFO:
        return (
          <>
            <h2 id="persona-title" className="modal-title">
              Alumni access
            </h2>
            <p className="modal-subtitle">
              A dedicated alumni experience is underway. If your school has issued credentials, continue with student
              sign-in for now.
            </p>
            <div className="modal-actions-split">
              <button type="button" className="primary" onClick={() => finalizeRole("STUDENT", { fromAlumni: true })}>
                Continue to sign in
              </button>
            </div>
          </>
        );
      case STEP.PARENT:
        return (
          <>
            <h2 id="persona-title" className="modal-title">
              Are you a parent or guardian?
            </h2>
            <p className="modal-subtitle">View schedules, announcements, and your child&apos;s progress.</p>
            <div className="modal-actions-split">
              <button type="button" className="primary" onClick={() => finalizeRole("PARENT")}>
                Yes
              </button>
              <button type="button" className="btn-outline" onClick={() => setStepStack((s) => [...s, STEP.STAFF])}>
                No
              </button>
            </div>
          </>
        );
      case STEP.STAFF:
        return (
          <>
            <h2 id="persona-title" className="modal-title">
              Are you on school faculty or leadership?
            </h2>
            <p className="modal-subtitle">Choose the account type supplied by your school.</p>
            <div className="modal-actions-stack">
              <button type="button" className="primary" onClick={() => finalizeRole("TEACHER")}>
                Classroom teacher
              </button>
              <button type="button" className="primary soft" onClick={() => finalizeRole("PRINCIPAL")}>
                Principal or head of school
              </button>
              <button type="button" className="btn-outline" onClick={() => setStepStack((s) => [...s, STEP.ADMIN_GATE])}>
                None of these
              </button>
            </div>
          </>
        );
      case STEP.ADMIN_GATE:
        return (
          <>
            <h2 id="persona-title" className="modal-title">
              Platform administrator?
            </h2>
            <p className="modal-subtitle">For teams who onboard schools, users, classes, and system settings.</p>
            <div className="modal-actions-split">
              <button type="button" className="primary" onClick={() => finalizeRole("ADMIN")}>
                Yes, administrative sign-in
              </button>
              <button type="button" className="btn-outline" onClick={() => setStepStack((s) => [...s, STEP.MANUAL])}>
                No, show all roles
              </button>
            </div>
          </>
        );
      case STEP.MANUAL:
        return (
          <>
            <h2 id="persona-title" className="modal-title">
              Choose your portal
            </h2>
            <p className="modal-subtitle">Match the portal to the account issued by your school.</p>
            <div className="modal-role-grid">
              {Object.entries(ROLE_LABELS).map(([value, label]) => (
                <button key={value} type="button" className="role-tile" onClick={() => finalizeRole(value)}>
                  {label}
                </button>
              ))}
            </div>
            <p className="modal-footnote modal-footnote-tight">
              <button type="button" className="text-like" onClick={() => setStepStack([STEP.STUDENT])}>
                Replay guided questions
              </button>
            </p>
          </>
        );
      default:
        return null;
    }
  }

  return (
    <div className="public-page">
      {phase === "persona" && (
        <div className="modal-overlay" role="presentation">
          <div className="modal-backdrop" aria-hidden="true" />
          <div
            className="modal-panel card modal-card modal-card-premium"
            role="dialog"
            aria-modal="true"
            aria-labelledby="persona-title"
          >
            {stepStack.length > 1 && (
              <button type="button" className="modal-back text-like" onClick={goBack}>
                ← Back
              </button>
            )}
            {renderPersonaBody()}
            {activeStep !== STEP.MANUAL && (
              <p className="modal-footnote">
                <button type="button" className="text-like" onClick={() => setStepStack([STEP.MANUAL])}>
                  Browse all portals
                </button>
              </p>
            )}
          </div>
        </div>
      )}

      <header className="site-header">
        <div className="shell">
          <div className="brand">
            <SchoolMonogram />
            <div className="brand-text">
              <p className="brand-kicker">EdRock Academy</p>
              <p className="masthead-wordmark">Unified Digital Campus</p>
            </div>
          </div>
        </div>
      </header>

      <div className="login-stage">
        <section className="login-grid">
          <div className="login-hero-stack">
            <div className="login-left">
              <p className="brand-kicker">Families &amp; faculty</p>
              <h1 className="display-serif">Education that endures beyond the timetable.</h1>
              <p className="muted lead">
                Curriculum, pastoral care, and community—aligned in one authoritative portal trusted by guardians and
                staff worldwide.
              </p>
            </div>
            <div className="bento-row" aria-label="School highlights">
              <article className="bento-tile">
                <p className="bento-stat">
                  IB &amp;
                  <br /> British pathways
                </p>
                <p className="bento-caption">Seamless reporting for families relocating across curricula.</p>
              </article>
              <article className="bento-tile">
                <p className="bento-stat">
                  Unified
                  <br /> safeguarding
                </p>
                <p className="bento-caption">Controlled access tiers for students, guardians, faculty, and leaders.</p>
              </article>
              <article className="bento-tile">
                <p className="bento-stat">
                  People-first
                  <br /> UX
                </p>
                <p className="bento-caption">Built to match the rituals of exemplary school reception desks.</p>
              </article>
            </div>
          </div>

          <form onSubmit={submit} className={`card login-card login-card-panel ${phase === "persona" ? "login-card-dim" : ""}`}>
            <p className="panel-eyebrow">Secure sign-in</p>
            <h2 className="display-serif-xs panel-title">Access your workspace</h2>
            {phase === "credentials" && (
              <div className="role-banner">
                <span className="role-banner-label">Portal</span>
                <span className="role-banner-value">{ROLE_LABELS[expectedRole] || expectedRole}</span>
                <button type="button" className="text-like role-banner-change" onClick={reopenPersona}>
                  Change
                </button>
              </div>
            )}
            {phase === "persona" && (
              <p className="muted login-hint">
                Complete the prompts above to tailor this form—the same flow used by selective schools globally.
              </p>
            )}
            {alumniPath && phase === "credentials" && (
              <p className="muted alumni-note">
                Alumni pathway — using provisional student sign-in until the alumni desk is activated.
              </p>
            )}
            <label>Username / email</label>
            <input value={login} onChange={(e) => setLogin(e.target.value)} disabled={phase === "persona"} autoComplete="username" />
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={phase === "persona"}
              autoComplete="current-password"
            />
            {expectedRole !== "ADMIN" && (
              <>
                <label>School name</label>
                <input
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  list="school-hints"
                  disabled={phase === "persona"}
                  autoComplete="organization"
                />
                <datalist id="school-hints">
                  {schoolHints.map((s) => (
                    <option key={s.schoolId} value={s.schoolName} />
                  ))}
                </datalist>
              </>
            )}
            {error && <p className="error">{error}</p>}
            <button className="primary" disabled={loading || phase === "persona"} type="submit">
              {loading ? "Signing in…" : "Sign in"}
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
