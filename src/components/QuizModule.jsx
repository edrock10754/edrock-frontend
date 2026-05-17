import { useCallback, useEffect, useState } from "react";
import { api } from "../api";

function formatWhen(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return "—";
  }
}

/** Lists class quizzes and runs the full take-quiz → submit → feedback flow for students. */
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
      setError("Answer every question before submitting.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const payload = {
        answers: session.questions.map((q) => ({ questionId: q.id, selectedIndex: answers[q.id] }))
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
        <h2 className="display-serif-xs">Academic Quizzes</h2>
        <p className="muted">Assigned assessments from your class curriculum.</p>
        {error && !session && <p className="error">{error}</p>}
        {loadingList ? (
          <p className="muted">Loading assessments…</p>
        ) : summaries.length === 0 ? (
          <p className="muted">No assessments are published for your class yet.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Assessment</th>
                <th>Subject</th>
                <th>Performance</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {summaries.map((q) => (
                <tr key={q.quizId}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{q.title}</div>
                    <div className="muted" style={{ fontSize: '0.8rem' }}>{q.questionCount} Questions</div>
                  </td>
                  <td><span className="badge glow" style={{ background: 'rgba(255,255,255,0.05)', boxShadow: 'none' }}>{q.subject || "General"}</span></td>
                  <td>
                    {q.bestScore != null ? (
                      <div style={{ fontWeight: 700, color: 'var(--accent-secondary)' }}>
                        {Math.round((q.bestScore / q.maxPossibleScore) * 100)}%
                      </div>
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </td>
                  <td>
                    <button type="button" className="btn-outline" style={{ padding: '0.4rem 1rem', width: 'auto' }} disabled={busy} onClick={() => startQuiz(q.quizId)}>
                      Launch
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {(session || (result && !session)) && (
        <div className="modal-overlay">
          <div className="modal-backdrop" />
          <div className="modal-panel">
            {session && (
              <>
                <button type="button" className="text-like" style={{ marginBottom: '1.5rem' }} onClick={closeRunner} disabled={busy}>
                  ← Abort Mission
                </button>
                <h2 className="modal-title">{session.title}</h2>
                <p className="modal-subtitle">Precision is key. Read every prompt carefully.</p>
                {error && <p className="error">{error}</p>}
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginBottom: '3rem' }}>
                  {session.questions.map((q, idx) => (
                    <div key={q.id}>
                      <p style={{ fontWeight: 600, marginBottom: '1rem' }}>{idx + 1}. {q.prompt}</p>
                      <div style={{ display: 'grid', gap: '0.75rem' }}>
                        {(q.options || []).map((opt, oi) => (
                          <button
                            key={oi}
                            className={answers[q.id] === oi ? "primary" : "btn-outline"}
                            style={{ textAlign: 'left', padding: '1rem', marginTop: 0 }}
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
                  <button type="button" className="btn-outline" disabled={busy} onClick={closeRunner}>Discard</button>
                  <button type="button" className="primary" disabled={busy} onClick={submitQuiz}>
                    {busy ? "Transmitting…" : "Submit Mission"}
                  </button>
                </div>
              </>
            )}

            {result && !session && (
              <>
                <h2 className="modal-title">Mission Report</h2>
                <div className="card" style={{ background: 'rgba(255,255,255,0.03)', textAlign: 'center', padding: '3rem' }}>
                  <p className="muted">Total Performance</p>
                  <h1 className="display-serif" style={{ margin: 0 }}>{Math.round((result.score / result.maxScore) * 100)}%</h1>
                  <p className="muted">{result.score} of {result.maxScore} correct</p>
                </div>
                
                <button type="button" className="primary" onClick={closeRunner}>Return to Portal</button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
