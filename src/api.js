const API_BASE = "http://localhost:8080/api/v1";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  if (!res.ok) {
    const maybeJson = await res.json().catch(() => ({}));
    throw new Error(maybeJson.message || maybeJson.error || `Request failed: ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  i18nLanguages: () => request("/i18n/languages"),

  login: (body) => request("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  schoolSuggestions: (query) => request(`/auth/schools?query=${encodeURIComponent(query || "")}`),
  forgotPassword: (email) => request("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) }),
  parentOtpRequest: (mobileOrEmail) =>
    request("/auth/parent/otp/request", { method: "POST", body: JSON.stringify({ mobileOrEmail }) }),
  parentOtpVerify: (mobileOrEmail, code) =>
    request("/auth/parent/otp/verify", { method: "POST", body: JSON.stringify({ mobileOrEmail, code }) }),
  socialStudentLogin: (provider, idToken) =>
    request("/auth/student/social", { method: "POST", body: JSON.stringify({ provider, idToken }) }),

  toggleTwoFactor: (token, enable) =>
    request("/profile/two-factor", {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ enable })
    }),

  studentProfile: (token) => request("/student/profile", { headers: { Authorization: `Bearer ${token}` } }),
  studentUpdateProfile: (token, body) =>
    request("/student/profile", {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(body)
    }),
  studentDashboard: (token) => request("/student/dashboard", { headers: { Authorization: `Bearer ${token}` } }),
  studentLeaderboard: (token) => request("/student/leaderboard", { headers: { Authorization: `Bearer ${token}` } }),
  studentLesson: (token, lessonId) =>
    request(`/student/lessons/${lessonId}`, { headers: { Authorization: `Bearer ${token}` } }),
  studentCompleteLesson: (token, lessonId) =>
    request(`/student/lessons/${lessonId}/complete`, { method: "POST", headers: { Authorization: `Bearer ${token}` } }),
  studentQuizzes: (token) => request("/student/quizzes", { headers: { Authorization: `Bearer ${token}` } }),
  studentQuizStart: (token, quizId) =>
    request(`/student/quizzes/${quizId}`, { headers: { Authorization: `Bearer ${token}` } }),
  studentQuizSubmit: (token, quizId, answers) =>
    request(`/student/quizzes/${quizId}/submit`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ answers })
    }),

  teacherDashboard: (token) => request("/teacher/dashboard", { headers: { Authorization: `Bearer ${token}` } }),
  teacherClassStudents: (token, classId) =>
    request(`/teacher/classes/${classId}/students`, { headers: { Authorization: `Bearer ${token}` } }),
  teacherStudentProfile: (token, classId, studentId) =>
    request(`/teacher/classes/${classId}/students/${studentId}`, { headers: { Authorization: `Bearer ${token}` } }),
  teacherUpdateNotes: (token, classId, studentId, body) =>
    request(`/teacher/classes/${classId}/students/${studentId}/notes`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ body })
    }),
  teacherExtraPractice: (token, classId, studentId, payload) =>
    request(`/teacher/classes/${classId}/students/${studentId}/extra-practice`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload)
    }),
  teacherLeaderboard: (token, classId, subject) =>
    request(`/teacher/classes/${classId}/leaderboard${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`, {
      headers: { Authorization: `Bearer ${token}` }
    }),
  teacherExportReport: (token, classId) =>
    request(`/teacher/classes/${classId}/reports/export`, { method: "POST", headers: { Authorization: `Bearer ${token}` } }),

  parentDashboard: (token) => request("/parent/dashboard", { headers: { Authorization: `Bearer ${token}` } }),
  parentChildProgress: (token, childId) =>
    request(`/parent/children/${childId}/progress`, { headers: { Authorization: `Bearer ${token}` } }),
  parentWhatsappPreview: (token, payload) =>
    request("/parent/whatsapp/preview", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload)
    }),

  principalDashboard: (token) => request("/principal/dashboard", { headers: { Authorization: `Bearer ${token}` } }),

  adminCreateSchool: (token, body) =>
    request("/admin/schools", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),
  adminCreateUser: (token, body) =>
    request("/admin/users", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),
  adminCreateClass: (token, body) =>
    request("/admin/classes", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),
  adminUpdateWhatsapp: (token, schoolId, body) =>
    request(`/admin/schools/${schoolId}/whatsapp`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(body)
    }),
  adminAnalytics: (token) => request("/admin/analytics/summary", { headers: { Authorization: `Bearer ${token}` } })
};
