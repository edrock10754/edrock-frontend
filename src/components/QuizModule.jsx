import { useCallback, useEffect, useState } from "react";
import { api } from "../api";

/** Lists class quizzes and runs the take-quiz → submit → feedback flow for students. */
export default function QuizModule({ token, onQuizFinished }) {
  const [summaries, setSummaries] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [session, setSession] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const reload = useCallback(() => {
    setLoadingList(true);
    api
      .studentQuizzes(token)
      .then((rows) => {
        setSummaries(rows || []);
        setError("");
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoadingList(false));
  }, [token]);

  useEffect(() => {
    reload();
  }, [reload]);

  async function startQuiz(quizId) {
    setError("");
    setBusy(true);
    setResult(null);
    try {
      const data = await api.studentQuizStart(token, quizId);
      setSession(data);
      setAnswers({});
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function submitQuiz() {
    if (!session) return;
    const missing = session.questions.filter((q) => answers[q.id] === undefined || answers[q.id] === null);
    if (missing.length > 0) {
      setError("Please answer every question before submitting.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const payload = {
        answers: session.questions.map((q) => ({ questionId: q.id, selectedIndex: answers[q.id] })),
      };
      const res = await api.studentQuizSubmit(token, session.quizId, payload);
      setResult(res);
      setSession(null);
      if (typeof onQuizFinished === "function") onQuizFinished();
      reload();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  function closeRunner() {
    setSession(null);
    setResult(null);
    setAnswers({});
    setError("");
  }

  return (
    <>
      <div className="card">
        <h2 className="display-serif-xs">✏️ Quiz time!</h2>
        <p className="muted">Show what you learned — earn points and badges.</p>
        {error && !session && <p className="error">{error}</p>}
        {loadingList ? (
          <p className="muted">Loading quizzes…</p>
        ) : summaries.length === 0 ? (
          <p className="muted">No quizzes yet. Check back soon! 📚</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Quiz</th>
                  <th>Subject</th>
                  <th>Best score</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {summaries.map((q) => (
                  <tr key={q.quizId}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{q.title}</div>
                      <div className="muted" style={{ fontSize: "0.8rem" }}>
                        {q.questionCount} questions
                      </div>
                    </td>
                    <td>
                      <span className="chip chip--quiz">{q.subject || "General"}</span>
                    </td>
                    <td>
                      {q.bestScore != null ? (
                        <strong style={{ color: "var(--green)" }}>
                          {Math.round((q.bestScore / q.maxPossibleScore) * 100)}%
                        </strong>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="primary soft btn-inline"
                        disabled={busy}
                        onClick={() => startQuiz(q.quizId)}
                      >
                        Start quiz 🚀
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {(session || (result && !session)) && (
        <div className="modal-overlay">
          <div className="modal-backdrop" onClick={!busy ? closeRunner : undefined} />
          <div className="modal-panel">
            {session && (
              <>
                <button type="button" className="text-like modal-back" onClick={closeRunner} disabled={busy}>
                  ← Go back
                </button>
                <h2 className="modal-title">🎯 {session.title}</h2>
                <p className="modal-subtitle">Pick the best answer for each question. You&apos;ve got this!</p>
                {error && <p className="error">{error}</p>}

                <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", marginBottom: "2rem" }}>
                  {session.questions.map((q, idx) => (
                    <div key={q.id}>
                      <p style={{ fontWeight: 700, marginBottom: "0.75rem" }}>
                        {idx + 1}. {q.prompt}
                      </p>
                      <div style={{ display: "grid", gap: "0.5rem" }}>
                        {(q.options || []).map((opt, oi) => (
                          <button
                            key={oi}
                            type="button"
                            className={`btn-outline quiz-option ${answers[q.id] === oi ? "is-selected" : ""}`}
                            onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="modal-actions-split">
                  <button type="button" className="btn-outline" disabled={busy} onClick={closeRunner}>
                    Cancel
                  </button>
                  <button type="button" className="primary" disabled={busy} onClick={submitQuiz} style={{ marginTop: 0 }}>
                    {busy ? "Submitting…" : "Submit answers ✨"}
                  </button>
                </div>
              </>
            )}

            {result && !session && (
              <>
                <h2 className="modal-title">🎉 Great job!</h2>
                <div className="quiz-result-score">
                  <p className="muted">Your score</p>
                  <p className="score-big">{Math.round((result.score / result.maxScore) * 100)}%</p>
                  <p className="muted">
                    {result.score} of {result.maxScore} correct
                  </p>
                  {(result.badgesEarned || []).length > 0 && (
                    <p style={{ marginTop: "1rem", fontWeight: 700 }}>
                      New badges: {(result.badgesEarned || []).join(", ")}
                    </p>
                  )}
                </div>
                <button type="button" className="primary" onClick={closeRunner}>
                  Back to dashboard
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
