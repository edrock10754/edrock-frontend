import { useEffect, useState } from "react";
import { api } from "../api";

const roles = ["STUDENT", "TEACHER", "PRINCIPAL", "PARENT", "ADMIN"];

export default function LoginForm({ onLogin }) {
  const [login, setLogin] = useState("student1");
  const [password, setPassword] = useState("password");
  const [expectedRole, setExpectedRole] = useState("STUDENT");
  const [schoolName, setSchoolName] = useState("EdRock Demo School");
  const [schoolHints, setSchoolHints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
    <section className="login-wrap">
      <div className="login-left">
        <p className="brand-kicker">Welcome to the Adventure</p>
        <h1>Learn. Play. Level Up.</h1>
        <p className="muted">
          A colorful and safe school universe where students, teachers, principals and parents grow together.
        </p>
        <div className="pill-row">
          <span className="pill">Math Sparks</span>
          <span className="pill">Reading Rockets</span>
          <span className="pill">Science Galaxy</span>
        </div>
      </div>
      <form onSubmit={submit} className="card login-card">
        <h2>Start Your Journey</h2>
        <label>Username / Email</label>
        <input value={login} onChange={(e) => setLogin(e.target.value)} />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <label>Role</label>
        <select value={expectedRole} onChange={(e) => setExpectedRole(e.target.value)}>
          {roles.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        {expectedRole !== "ADMIN" && (
          <>
            <label>School Name</label>
            <input value={schoolName} onChange={(e) => setSchoolName(e.target.value)} list="school-hints" />
            <datalist id="school-hints">
              {schoolHints.map((s) => (
                <option key={s.schoolId} value={s.schoolName} />
              ))}
            </datalist>
          </>
        )}
        {error && <p className="error">{error}</p>}
        <button className="primary" disabled={loading}>
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </section>
  );
}
