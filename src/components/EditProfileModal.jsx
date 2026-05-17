import { useEffect, useState } from "react";
import { api } from "../api";

/**
 * Edit Profile modal for students.
 * Lets the student update their name, email, and class.
 */
export default function EditProfileModal({ token, onClose, onSaved }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [classId, setClassId] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  // Load current profile on mount
  useEffect(() => {
    setLoading(true);
    api
      .studentProfile(token)
      .then((data) => {
        setFirstName(data.firstName || "");
        setLastName(data.lastName || "");
        setEmail(data.email || "");
        setClassId(data.classId != null ? String(data.classId) : "");
        setAvatarUrl(data.avatarUrl || "");
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [token]);

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      await api.studentUpdateProfile(token, {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        classId: classId.trim() ? Number(classId) : null,
        avatarUrl: avatarUrl.trim() || null,
      });
      setSuccess("Profile updated successfully!");
      if (typeof onSaved === "function") onSaved();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-backdrop" onClick={onClose} />
      <div className="modal-panel">
        <button
          type="button"
          className="text-like"
          style={{ marginBottom: "1rem" }}
          onClick={onClose}
          disabled={saving}
        >
          ← Back to Dashboard
        </button>

        <h2 className="modal-title">Edit Profile</h2>
        <p className="modal-subtitle">
          Update your personal information and class enrollment.
        </p>

        {loading ? (
          <p className="muted">Loading your profile…</p>
        ) : (
          <form onSubmit={handleSave}>
            {error && <p className="error">{error}</p>}
            {success && (
              <p
                style={{
                  color: "#22c55e",
                  fontWeight: 600,
                  marginBottom: "1rem",
                }}
              >
                {success}
              </p>
            )}

            <label htmlFor="edit-first-name">First Name</label>
            <input
              id="edit-first-name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Enter first name"
            />

            <label htmlFor="edit-last-name">Last Name</label>
            <input
              id="edit-last-name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Enter last name"
            />

            <label htmlFor="edit-email">Email</label>
            <input
              id="edit-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email address"
            />

            <label htmlFor="edit-class-id">Class ID</label>
            <input
              id="edit-class-id"
              type="number"
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              placeholder="Enter your class ID to switch classes"
            />
            <p
              className="muted"
              style={{ fontSize: "0.78rem", marginTop: "0.3rem" }}
            >
              Ask your teacher for the Class ID if you need to change classes.
            </p>

            <label htmlFor="edit-avatar">Avatar URL (optional)</label>
            <input
              id="edit-avatar"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://example.com/photo.jpg"
            />

            <div
              className="modal-actions-split"
              style={{ marginTop: "2rem" }}
            >
              <button
                type="button"
                className="btn-outline"
                onClick={onClose}
                disabled={saving}
              >
                Cancel
              </button>
              <button type="submit" className="primary" disabled={saving}>
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
