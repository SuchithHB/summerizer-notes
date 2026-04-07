"use client";

import { useState, useEffect } from "react";

interface AskNotesProps {
  notes: string;
}

export default function AskNotes({ notes }: AskNotesProps) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [score, setScore] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  useEffect(() => {
    // Only generate suggestions if we have enough text
    if (!notes || notes.trim().length < 50) {
      setSuggestions([
        "What is the main topic here?",
        "Can you summarize this?",
        "What are the key takeaways?"
      ]);
      return;
    }

    let isMounted = true;
    
    const fetchSuggestions = async () => {
      setLoadingSuggestions(true);
      try {
        const res = await fetch("/api/ask/suggest", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ context: notes }),
        });
        const data = await res.json();
        if (isMounted && data.questions && data.questions.length > 0) {
          setSuggestions(data.questions);
        }
      } catch (err) {
        console.error("Failed to fetch suggestions", err);
      } finally {
        if (isMounted) setLoadingSuggestions(false);
      }
    };

    fetchSuggestions();

    return () => { isMounted = false; };
  }, [notes]);

  const handleAsk = async () => {
    if (!question.trim()) { setError("Please enter a question."); return; }
    if (!notes.trim()) { setError("Please paste your notes first."); return; }
    setLoading(true);
    setError("");
    setAnswer("");
    setScore(null);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, context: notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "QA failed");
      setAnswer(data.answer);
      setScore(data.score);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const confidenceColor = (s: number) =>
    s > 0.7 ? "#22c55e" : s > 0.4 ? "#f59e0b" : "#ef4444";

  return (
    <div className="feature-card">
      <div className="feature-header">
        <div className="feature-icon-wrap ask-icon">💬</div>
        <div>
          <h3 className="feature-title">Ask From Notes</h3>
          <p className="feature-desc">Ask anything — answers are extracted directly from your notes, no hallucination</p>
        </div>
      </div>

      <div className="sample-qs">
        <span className="sample-qs-label">{loadingSuggestions ? "Generating ideas..." : "Try:"}</span>
        {(!loadingSuggestions && suggestions.length > 0) && suggestions.map((q, idx) => (
          <button
            key={idx}
            className="sample-q-chip"
            onClick={() => setQuestion(q)}
          >
            {q}
          </button>
        ))}
      </div>

      <div className="ask-input-row">
        <input
          className="ask-input"
          type="text"
          placeholder="Type your question…"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAsk()}
        />
        <button
          className={`btn-primary btn-sm ${loading ? "btn-loading" : ""}`}
          onClick={handleAsk}
          disabled={loading}
        >
          {loading ? <span className="spinner" /> : "Ask →"}
        </button>
      </div>

      {error && <div className="error-box">{error}</div>}

      {answer && (
        <div className="result-box">
          <div className="answer-header">
            <h4 className="result-label">💡 Answer</h4>
            {score !== null && (
              <span
                className="confidence-badge"
                style={{ borderColor: confidenceColor(score), color: confidenceColor(score) }}
              >
                {(score * 100).toFixed(0)}% confidence
              </span>
            )}
          </div>
          <p className="result-text answer-text">{answer}</p>
          <p className="answer-note">📌 Answer extracted from your notes — not generated from the internet</p>
        </div>
      )}
    </div>
  );
}
