const PREFIX = "edrock:learning:";

export const TOTAL_TOPICS = 80;

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key)) || [];
  } catch {
    return [];
  }
}

function write(key, arr) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(arr));
  } catch {
    /* ignore storage errors */
  }
}

export function getCompletedTopics(subject) {
  return new Set(read(`completed:${subject}`));
}

export function setCompletedTopics(subject, set) {
  write(`completed:${subject}`, [...set]);
}

export function getBookmarks(subject) {
  return new Set(read(`bookmarks:${subject}`));
}

export function setBookmarks(subject, set) {
  write(`bookmarks:${subject}`, [...set]);
}

export function getSubjectProgress(subject, total = TOTAL_TOPICS) {
  const count = read(`completed:${subject}`).length;
  if (!total) return 0;
  return Math.min(100, Math.round((count / total) * 100));
}
