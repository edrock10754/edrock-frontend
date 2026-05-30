import { useEffect, useState } from "react";
import { api } from "../api";

export default function AdminPage({ token, section = "learning" }) {
  const [analytics, setAnalytics] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [userForm, setUserForm] = useState({
    username: "",
    email: "",
    password: "password",
    firstName: "",
    lastName: "",
    role: "TEACHER",
    schoolId: "",
  });
  const [classForm, setClassForm] = useState({ schoolId: "", name: "", teacherUserId: "" });
  const [waForm, setWaForm] = useState({ schoolId: "", webhookUrl: "", providerApiKey: "", enabled: false });
  const [schoolForm, setSchoolForm] = useState({
    name: "",
    brandingLogoUrl: "",
    principalUsername: "",
    principalEmail: "",
    principalPassword: "",
    principalFirstName: "",
    principalLastName: "",
  });

  async function loadAnalytics() {
    try {
      setError("");
      setAnalytics(await api.adminAnalytics(token));
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    if (section === "overview" || section === "progress") {
      loadAnalytics();
    }
  }, [section, token]);

  async function createSchool(e) {
    e.preventDefault();
    try {
      setError("");
      setResult(await api.adminCreateSchool(token, schoolForm));
    } catch (e) {
      setError(e.message);
    }
  }

  async function createUser(e) {
    e.preventDefault();
    try {
      setError("");
      setResult(await api.adminCreateUser(token, { ...userForm, schoolId: userForm.schoolId ? Number(userForm.schoolId) : null }));
    } catch (e) {
      setError(e.message);
    }
  }

  async function createClass(e) {
    e.preventDefault();
    try {
      setError("");
      setResult(
        await api.adminCreateClass(token, {
          schoolId: Number(classForm.schoolId),
          name: classForm.name,
          teacherUserId: Number(classForm.teacherUserId),
        })
      );
    } catch (e) {
      setError(e.message);
    }
  }

  async function updateWhatsapp(e) {
    e.preventDefault();
    try {
      setError("");
      setResult(
        await api.adminUpdateWhatsapp(token, Number(waForm.schoolId), {
          webhookUrl: waForm.webhookUrl,
          providerApiKey: waForm.providerApiKey,
          enabled: waForm.enabled,
        })
      );
    } catch (e) {
      setError(e.message);
    }
  }

  const kpiBlock = (
    <div className="kpi-grid">
      <div className="card kpi">
        <p className="muted">Students</p>
        <h3>{analytics?.totalStudents ?? "-"}</h3>
      </div>
      <div className="card kpi">
        <p className="muted">Teachers</p>
        <h3>{analytics?.totalTeachers ?? "-"}</h3>
      </div>
      <div className="card kpi">
        <p className="muted">Classes</p>
        <h3>{analytics?.totalClasses ?? "-"}</h3>
      </div>
    </div>
  );

  if (section === "overview") {
    return (
      <div className="stack portal-screen">
        {error && <p className="error">{error}</p>}
        {kpiBlock}
        <p className="muted">Use Learning to create schools, users, and classes.</p>
      </div>
    );
  }

  if (section === "progress") {
    return (
      <div className="stack portal-screen">
        {error && <p className="error">{error}</p>}
        {kpiBlock}
        <div className="card toolbar">
          <h3 className="display-serif-xs">Analytics</h3>
          <button type="button" className="primary btn-inline" onClick={loadAnalytics}>
            Refresh analytics
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="stack portal-screen">
      {error && <p className="error">{error}</p>}
      <div className="card">
        <h3 className="display-serif-xs">Create school</h3>
        <form onSubmit={createSchool} className="grid">
          {Object.keys(schoolForm).map((key) => (
            <input
              key={key}
              placeholder={key}
              value={schoolForm[key]}
              onChange={(e) => setSchoolForm((prev) => ({ ...prev, [key]: e.target.value }))}
            />
          ))}
          <button type="submit" className="primary">
            Create school
          </button>
        </form>
      </div>
      <div className="card">
        <h3>Create user</h3>
        <form onSubmit={createUser} className="grid">
          {Object.keys(userForm).map((key) => (
            <input
              key={key}
              placeholder={key}
              value={userForm[key]}
              onChange={(e) => setUserForm((prev) => ({ ...prev, [key]: e.target.value }))}
            />
          ))}
          <button type="submit" className="primary">
            Create user
          </button>
        </form>
      </div>
      <div className="card">
        <h3>Create class</h3>
        <form onSubmit={createClass} className="grid">
          {Object.keys(classForm).map((key) => (
            <input
              key={key}
              placeholder={key}
              value={classForm[key]}
              onChange={(e) => setClassForm((prev) => ({ ...prev, [key]: e.target.value }))}
            />
          ))}
          <button type="submit" className="primary">
            Create class
          </button>
        </form>
      </div>
      <div className="card">
        <h3>WhatsApp config</h3>
        <form onSubmit={updateWhatsapp} className="grid">
          <input placeholder="schoolId" value={waForm.schoolId} onChange={(e) => setWaForm((p) => ({ ...p, schoolId: e.target.value }))} />
          <input placeholder="webhookUrl" value={waForm.webhookUrl} onChange={(e) => setWaForm((p) => ({ ...p, webhookUrl: e.target.value }))} />
          <input placeholder="providerApiKey" value={waForm.providerApiKey} onChange={(e) => setWaForm((p) => ({ ...p, providerApiKey: e.target.value }))} />
          <label>
            <input type="checkbox" checked={waForm.enabled} onChange={(e) => setWaForm((p) => ({ ...p, enabled: e.target.checked }))} />
            Enabled
          </label>
          <button type="submit" className="primary">
            Update WhatsApp
          </button>
        </form>
      </div>
      {result && (
        <div className="card">
          <h3>Last operation</h3>
          <p>
            Result ID: <strong>{result.id}</strong>
            {result.name ? ` — ${result.name}` : ""}
          </p>
        </div>
      )}
    </div>
  );
}
