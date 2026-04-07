"use client";

import { useState } from "react";

interface Flashcard {
  question: string;
  answer: string;
}

interface FlashcardsProps {
  summary: string;
}

export default function Flashcards({ summary }: FlashcardsProps) {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [flipped, setFlipped] = useState<boolean[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!summary.trim()) {
      setError("Please summarize your notes first (tab 1), then generate flashcards.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ summary }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Flashcard generation failed");
      setCards(data.cards ?? []);
      setFlipped(new Array(data.cards?.length ?? 0).fill(false));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const toggleCard = (i: number) => {
    setFlipped((prev) => prev.map((v, idx) => (idx === i ? !v : v)));
  };

  return (
    <div className="feature-card">
      <div className="feature-header">
        <div className="feature-icon-wrap flash-icon">🃏</div>
        <div>
          <h3 className="feature-title">Flashcard Generator</h3>
          <p className="feature-desc">5 flippable Q&A cards generated from your summarized notes</p>
        </div>
      </div>

      <button
        className={`btn-primary ${loading ? "btn-loading" : ""}`}
        onClick={handleGenerate}
        disabled={loading}
      >
        {loading ? <><span className="spinner" /> Generating Cards…</> : "🃏 Generate Flashcards"}
      </button>

      {error && <div className="error-box">{error}</div>}

      {cards.length > 0 && (
        <div className="cards-grid">
          {cards.map((card, i) => (
            <div
              key={i}
              className={`flashcard ${flipped[i] ? "flipped" : ""}`}
              onClick={() => toggleCard(i)}
            >
              <div className="flashcard-inner">
                <div className="flashcard-front">
                  <span className="card-label">Question {i + 1}</span>
                  <p className="card-text">{card.question}</p>
                  <span className="card-hint">Click to reveal answer</span>
                </div>
                <div className="flashcard-back">
                  <span className="card-label">Answer</span>
                  <p className="card-text">{card.answer}</p>
                  <span className="card-hint">Click to see question</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {cards.length > 0 && (
        <p className="cards-tip">
          💡 Click any card to flip it. Cards are based on your summarized notes.
        </p>
      )}
    </div>
  );
}
