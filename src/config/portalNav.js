export const PORTAL_SECTIONS = {
  overview: { id: "overview", label: "Overview", icon: "🏠" },
  learning: { id: "learning", label: "Learning", icon: "📚" },
  quizzes: { id: "quizzes", label: "Quizzes", icon: "📝" },
  progress: { id: "progress", label: "Progress", icon: "⭐" },
  resources: { id: "resources", label: "Resources", icon: "🧰" },
};

export const PORTAL_SECTION_LIST = Object.values(PORTAL_SECTIONS);

const ROLE_SECTION_IDS = {
  STUDENT: ["overview", "learning", "quizzes", "progress", "resources"],
};

const DEFAULT_SECTION_IDS = ["overview", "learning", "progress", "resources"];

export function getPortalSections(role) {
  const ids = ROLE_SECTION_IDS[role] || DEFAULT_SECTION_IDS;
  return ids.map((id) => PORTAL_SECTIONS[id]);
}
