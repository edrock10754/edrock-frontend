import { useState } from "react";
import {
  getBookmarks,
  getCompletedTopics,
  setBookmarks,
  setCompletedTopics,
  TOTAL_TOPICS,
} from "../../utils/learningProgress";

const CHAPTERS = Array.from({ length: 10 }, (_, c) => ({
  id: c + 1,
  title: `Chapter ${c + 1}`,
  topics: Array.from({ length: 8 }, (_, t) => ({
    id: `${c + 1}.${t + 1}`,
    title: `Topic ${c + 1}.${t + 1}`,
  })),
}));

const FLAT_TOPICS = CHAPTERS.flatMap((c) => c.topics.map((t) => t.id));

export default function SubjectExplorer({ subject, icon = "📘", onBack, onProgressChange }) {
  const [openChapter, setOpenChapter] = useState(1);
  const [activeTopic, setActiveTopic] = useState("1.1");
  const [completed, setCompleted] = useState(() => getCompletedTopics(subject));
  const [bookmarks, setBookmarksState] = useState(() => getBookmarks(subject));

  const currentChapter = CHAPTERS.find((c) => String(c.id) === String(activeTopic).split(".")[0]);
  const currentTopic = currentChapter?.topics.find((t) => t.id === activeTopic);

  const idx = FLAT_TOPICS.indexOf(activeTopic);
  const isComplete = completed.has(activeTopic);
  const isBookmarked = bookmarks.has(activeTopic);
  const percent = Math.round((completed.size / TOTAL_TOPICS) * 100);

  function goToIndex(i) {
    if (i < 0 || i >= FLAT_TOPICS.length) return;
    const id = FLAT_TOPICS[i];
    setActiveTopic(id);
    setOpenChapter(Number(id.split(".")[0]));
  }

  function toggleComplete() {
    setCompleted((prev) => {
      const next = new Set(prev);
      if (next.has(activeTopic)) next.delete(activeTopic);
      else next.add(activeTopic);
      setCompletedTopics(subject, next);
      if (typeof onProgressChange === "function") onProgressChange();
      return next;
    });
  }

  function toggleBookmark() {
    setBookmarksState((prev) => {
      const next = new Set(prev);
      if (next.has(activeTopic)) next.delete(activeTopic);
      else next.add(activeTopic);
      setBookmarks(subject, next);
      return next;
    });
  }

  return (
    <div className="subject-explorer--full">
      <div className="subject-explorer-topbar">
        <div className="subject-explorer-heading">
          <h2 className="display-serif-xs subject-explorer-title">
            <span aria-hidden="true">{icon}</span> {subject}
          </h2>
          <p className="muted">Browse chapters and topics to start learning. · {percent}% complete</p>
        </div>
        <button type="button" className="btn-outline btn-inline subject-explorer-back" onClick={onBack}>
          ← Back to subjects
        </button>
      </div>

      <div className="subject-explorer-body">
        <aside className="chapter-pane" aria-label="Chapters">
          {CHAPTERS.map((ch) => {
            const expanded = openChapter === ch.id;
            return (
              <div className="chapter-item" key={ch.id}>
                <button
                  type="button"
                  className={`chapter-toggle ${expanded ? "is-open" : ""}`}
                  onClick={() => setOpenChapter(expanded ? null : ch.id)}
                  aria-expanded={expanded}
                >
                  <span>{ch.title}</span>
                  <span className="chapter-caret" aria-hidden="true">
                    {expanded ? "▾" : "▸"}
                  </span>
                </button>
                {expanded && (
                  <ul className="topic-list">
                    {ch.topics.map((tp) => (
                      <li key={tp.id}>
                        <button
                          type="button"
                          className={`topic-item ${activeTopic === tp.id ? "is-active" : ""} ${
                            completed.has(tp.id) ? "is-complete" : ""
                          }`}
                          onClick={() => setActiveTopic(tp.id)}
                        >
                          <span className="topic-num">{tp.id}</span>
                          <span>{tp.title}</span>
                          {completed.has(tp.id) && (
                            <span className="topic-check" aria-hidden="true">
                              ✓
                            </span>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </aside>

        <section className="lesson-content card">
          <div className="lesson-content-scroll">
            <span className="chip chip--lesson">{currentChapter ? currentChapter.title : "Chapter"}</span>
            <h3 className="display-serif-xs lesson-title">{currentTopic ? currentTopic.title : "Select a topic"}</h3>
            <p className="muted lesson-subtitle">
              {subject}
              {currentChapter ? ` · ${currentChapter.title}` : ""}
            </p>
            <p className="lesson-body">
              This is the lesson space for {currentTopic ? currentTopic.id : "your selected topic"}. Lesson videos,
              readings, and activities for this topic will appear here.
            </p>
          </div>

          <footer className="lesson-toolbar">
            <button
              type="button"
              className="lesson-btn lesson-btn--back"
              disabled={idx <= 0}
              onClick={() => goToIndex(idx - 1)}
            >
              ← Back
            </button>
            <div className="lesson-toolbar-mid">
              <button
                type="button"
                className={`lesson-btn lesson-btn--bookmark ${isBookmarked ? "is-active" : ""}`}
                onClick={toggleBookmark}
                aria-pressed={isBookmarked}
                title={isBookmarked ? "Remove bookmark" : "Bookmark this topic"}
              >
                {isBookmarked ? "🔖 Bookmarked" : "🔖 Bookmark"}
              </button>
              <button
                type="button"
                className={`lesson-btn lesson-btn--complete ${isComplete ? "is-complete" : ""}`}
                onClick={toggleComplete}
                aria-pressed={isComplete}
                title={isComplete ? "Mark as not complete" : "Mark as complete"}
              >
                {isComplete ? "✓ Completed" : "✓ Mark complete"}
              </button>
            </div>
            <button
              type="button"
              className="lesson-btn lesson-btn--next"
              disabled={idx >= FLAT_TOPICS.length - 1}
              onClick={() => goToIndex(idx + 1)}
            >
              Next →
            </button>
          </footer>
        </section>
      </div>
    </div>
  );
}
