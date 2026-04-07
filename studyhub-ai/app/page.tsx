"use client";

import { useState } from "react";
import NoteInput from "@/components/NoteInput";
import SummaryBox from "@/components/SummaryBox";
import AskNotes from "@/components/AskNotes";
import Flashcards from "@/components/Flashcards";
import PlacementPanel from "@/components/PlacementPanel";

const TABS = [
  { id: "summarize", label: "Summarize", icon: "🧠" },
  { id: "ask", label: "Ask Notes", icon: "💬" },
  { id: "flashcards", label: "Flashcards", icon: "🃏" },
  { id: "placement", label: "Placement Tips", icon: "🎯" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function Home() {
  const [notes, setNotes] = useState("");
  const [summary, setSummary] = useState("");
  const [activeTab, setActiveTab] = useState<TabId>("summarize");

  return (
    <main className="page-root">
      {/* Background orbs */}
      <div className="bg-orb orb-1" />
      <div className="bg-orb orb-2" />
      <div className="bg-orb orb-3" />

      {/* Hero Header */}
      <header className="hero">
        <div className="hero-badge">✦ AI-Powered Study Assistant</div>
        <h1 className="hero-title">
          Study<span className="gradient-text">Hub</span> AI
        </h1>
        <p className="hero-subtitle">
          Summarize notes · Ask questions · Generate flashcards · Get data-backed placement tips
        </p>
        <div className="hero-chips">
          <span className="hero-chip">🤗 Hugging Face</span>
          <span className="hero-chip">⚡ Groq LLaMA 3</span>
          <span className="hero-chip">📊 Kaggle Dataset</span>
          <span className="hero-chip">🗄️ Supabase Storage</span>
        </div>
      </header>

      <div className="content-wrapper">
        {/* Notes Input */}
        <section className="notes-section">
          <NoteInput notes={notes} setNotes={setNotes} />
        </section>

        {/* Tab Navigation */}
        <nav className="tab-nav" role="tablist">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`tab-btn ${activeTab === tab.id ? "tab-active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
              id={`tab-${tab.id}`}
            >
              <span className="tab-icon">{tab.icon}</span>
              <span className="tab-label">{tab.label}</span>
            </button>
          ))}
        </nav>

        {/* Tab Panels */}
        <section className="panel-section">
          {activeTab === "summarize" && (
            <SummaryBox notes={notes} onSummaryReady={setSummary} />
          )}
          {activeTab === "ask" && <AskNotes notes={notes} />}
          {activeTab === "flashcards" && <Flashcards summary={summary} />}
          {activeTab === "placement" && (
            <PlacementPanel notes={notes} summary={summary} />
          )}
        </section>
      </div>

      {/* Footer */}
      <footer className="page-footer">
        <p>
          Built with <span className="footer-highlight">Next.js</span> ·{" "}
          <span className="footer-highlight">Hugging Face</span> ·{" "}
          <span className="footer-highlight">Groq</span> ·{" "}
          <span className="footer-highlight">Supabase</span>
        </p>
        <p className="footer-sub">Placement data from Kaggle campus recruitment dataset · 215 student records</p>
      </footer>
    </main>
  );
}
