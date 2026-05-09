import { useState } from "react";
import { api } from "../api";

export default function AdminPage({ token }) {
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
    schoolId: ""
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
    principalLastName: ""
  });

  async function loadAnalytics() {
    try {
      setError("");
      setAnalytics(await api.adminAnalytics(token));
    } catch (e) {
      setError(e.message);
    }
  }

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
          teacherUserId: Number(classForm.teacherUserId)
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
          enabled: waForm.enabled
        })
      );
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <section className="stack">
      {error && <p className="error">{error}</p>}
      <div className="kpi-grid">
        <div className="card kpi">
          <p className="muted">Total Students</p>
          <h3>{analytics?.totalStudents ?? "-"}</h3>
        </div>
        <div className="card kpi">
          <p className="muted">Total Teachers</p>
          <h3>{analytics?.totalTeachers ?? "-"}</h3>
        </div>
        <div className="card kpi">
          <p className="muted">Total Classes</p>
          <h3>{analytics?.totalClasses ?? "-"}</h3>
        </div>
      </div>

      <div className="card toolbar">
        <h3>Administration Command Center</h3>
        <button className="primary" onClick={loadAnalytics}>
          Refresh Analytics
        </button>
      </div>

      <div className="card">
        <h3>Create School + Principal Account</h3>
        <form onSubmit={createSchool} className="grid">
          {Object.keys(schoolForm).map((key) => (
            <input
              key={key}
              placeholder={key}
              value={schoolForm[key]}
              onChange={(e) => setSchoolForm((prev) => ({ ...prev, [key]: e.target.value }))}
            />
          ))}
          <button className="primary">Create School</button>
        </form>
      </div>

      <div className="card">
        <h3>Create User</h3>
        <form onSubmit={createUser} className="grid">
          {Object.keys(userForm).map((key) => (
            <input
              key={key}
              placeholder={key}
              value={userForm[key]}
              onChange={(e) => setUserForm((prev) => ({ ...prev, [key]: e.target.value }))}
            />
          ))}
          <button className="primary">Create User</button>
        </form>
      </div>

      <div className="card">
        <h3>Create Class</h3>
        <form onSubmit={createClass} className="grid">
          {Object.keys(classForm).map((key) => (
            <input
              key={key}
              placeholder={key}
              value={classForm[key]}
              onChange={(e) => setClassForm((prev) => ({ ...prev, [key]: e.target.value }))}
            />
          ))}
          <button className="primary">Create Class</button>
        </form>
      </div>

      <div className="card">
        <h3>Update WhatsApp Config</h3>
        <form onSubmit={updateWhatsapp} className="grid">
          <input
            placeholder="schoolId"
            value={waForm.schoolId}
            onChange={(e) => setWaForm((prev) => ({ ...prev, schoolId: e.target.value }))}
          />
          <input
            placeholder="webhookUrl"
            value={waForm.webhookUrl}
            onChange={(e) => setWaForm((prev) => ({ ...prev, webhookUrl: e.target.value }))}
          />
          <input
            placeholder="providerApiKey"
            value={waForm.providerApiKey}
            onChange={(e) => setWaForm((prev) => ({ ...prev, providerApiKey: e.target.value }))}
          />
          <label>
            <input
              type="checkbox"
              checked={waForm.enabled}
              onChange={(e) => setWaForm((prev) => ({ ...prev, enabled: e.target.checked }))}
            />
            Enabled
          </label>
          <button className="primary">Update WhatsApp</button>
        </form>
      </div>

      {result && (
        <div className="card">
          <h3>Last Operation</h3>
          <p>
            School created with ID: <strong>{result.id}</strong> - {result.name}
          </p>
        </div>
      )}
    </section>
  );
}
