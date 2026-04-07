"use client";

import { useState } from "react";

interface PlacementPanelProps {
  notes: string;
  summary: string;
}

interface PlacementStats {
  domain: string;
  rate: string;
  avgDegreeP: string;
  avgSalary: string;
  workexWithRate: string;
  workexWithoutRate: string;
}

export default function PlacementPanel({ notes, summary }: PlacementPanelProps) {
  const [topic, setTopic] = useState("");
  const [tip, setTip] = useState("");
  const [stats, setStats] = useState<PlacementStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGetTip = async () => {
    if (!notes.trim() && !summary.trim()) {
      setError("Please paste your notes or summarize them first.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/placement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topic.trim() || "Computer Science", summary }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Placement tip failed");
      setTip(data.tip);
      setStats(data.stats);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const tipLines = tip
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  return (
    <div className="feature-card">
      <div className="feature-header">
        <div className="feature-icon-wrap placement-icon">🎯</div>
        <div>
          <h3 className="feature-title">Placement Tips</h3>
          <p className="feature-desc">Data-backed advice from a real Kaggle campus recruitment dataset</p>
        </div>
      </div>

      <div className="data-badge-row">
        <span className="data-badge">📊 Powered by Kaggle Dataset</span>
        <span className="data-badge">215 students • Real placement data</span>
      </div>

      <div className="ask-input-row">
        <input
          className="ask-input"
          type="text"
          placeholder="Enter your topic (e.g. DBMS, Algorithms, Marketing)…"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleGetTip()}
        />
        <button
          className={`btn-primary btn-sm ${loading ? "btn-loading" : ""}`}
          onClick={handleGetTip}
          disabled={loading}
        >
          {loading ? <span className="spinner" /> : "Get Tip →"}
        </button>
      </div>

      {error && <div className="error-box">{error}</div>}

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-value">{stats.rate}%</span>
            <span className="stat-label">Placement Rate ({stats.domain})</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.avgDegreeP}%</span>
            <span className="stat-label">Avg UG Score (Placed)</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.workexWithRate}%</span>
            <span className="stat-label">With Work Experience</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">₹{parseInt(stats.avgSalary).toLocaleString("en-IN")}</span>
            <span className="stat-label">Avg Salary Offered</span>
          </div>
        </div>
      )}

      {tipLines.length > 0 && (
        <div className="result-box placement-result">
          <h4 className="result-label">🎯 Placement Insights</h4>
          <ol className="placement-list">
            {tipLines.map((line, i) => (
              <li key={i} className="placement-line">
                {line.replace(/^\d+\.\s*/, "")}
              </li>
            ))}
          </ol>
          <p className="data-note">
            📈 This advice is grounded in real campus recruitment data — not generic tips.
          </p>
        </div>
      )}
    </div>
  );
}
