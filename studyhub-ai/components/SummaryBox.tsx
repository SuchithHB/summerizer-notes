"use client";

import { useState } from "react";

interface SummaryBoxProps {
  notes: string;
  onSummaryReady: (summary: string) => void;
}

export default function SummaryBox({ notes, onSummaryReady }: SummaryBoxProps) {
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState("");
  const [bullets, setBullets] = useState<string[]>([]);
  const [error, setError] = useState("");

  const handleSummarize = async () => {
    if (!notes.trim()) {
      setError("Please paste your notes first.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Summarization failed");
      setSummary(data.summary);
      setBullets(data.bullets || []);
      onSummaryReady(data.summary);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="feature-card">
      <div className="feature-header">
        <div className="feature-icon-wrap summarize-icon">🧠</div>
        <div>
          <h3 className="feature-title">Summarize Notes</h3>
          <p className="feature-desc">Get a sharp summary + 5 key takeaways from your notes using AI</p>
        </div>
      </div>

      <button
        className={`btn-primary ${loading ? "btn-loading" : ""}`}
        onClick={handleSummarize}
        disabled={loading}
      >
        {loading ? <><span className="spinner" /> Summarizing…</> : "✨ Summarize My Notes"}
      </button>

      {error && <div className="error-box">{error}</div>}

      {summary && (
        <div className="result-box">
          <div className="result-section">
            <h4 className="result-label">📋 Summary</h4>
            <p className="result-text">{summary}</p>
          </div>

          {bullets.length > 0 && (
            <div className="result-section">
              <h4 className="result-label">⚡ Key Takeaways</h4>
              <ul className="bullet-list">
                {bullets.map((b, i) => (
                  <li key={i} className="bullet-item">
                    <span className="bullet-num">{i + 1}</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
