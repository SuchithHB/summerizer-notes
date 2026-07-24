# 🎓 StudyHub AI

StudyHub AI is an intelligent, single-workspace student revision portal designed to bridge the gap between academic study workflows and data-backed career preparedness. 

Unlike generic chatbots that output superficial interview advice, StudyHub AI couples open-source Hugging Face models with localized, pre-computed real campus recruitment metrics (sourced from Kaggle). When a student interacts with their notes, the system provides hyper-contextual, data-grounded feedback indicating how their study domain directly correlates to historical hiring patterns, average starting salaries, and profile benchmark requirements.

---

## 🛠️ The Core Value Proposition

| Traditional Learning Tools | StudyHub AI Core Advantages |
| :--- | :--- |
| **Generic Advice:** Hardcoded "This topic is important for technical interviews" text. | **Data-Backed Insights:** "Students tracking this domain with >65% in UG courses achieved an 88% hiring conversion rate in the dataset." |
| **Fragmented Workflows:** Use separate tools for summarizing, testing, and flashcards. | **Unified Execution:** Seamlessly flows from Note Upload → Abstract Summary → Extractive Q&A → Active Recall Flashcards → Placement Relevance. |
| **Heavy Cloud Overhead:** Expensive API costs or GPU runtimes. | **Edge & Free-Tier Optimization:** Next.js App Router powered entirely by free serverless Hugging Face endpoints and lightweight local JSON lookups. |

---

## ✨ Core Feature Suite

### 📄 Feature 1 — Note Summarization
Accepts unstructured text or note uploads. Utilizes a token-optimized Hugging Face pipeline to distill complex documents into a dense high-level overview alongside exactly 5 key takeaway bullet points.
*   **Primary Engine:** `sshleifer/distilbart-cnn-12-6`
*   **Deterministic Fallback:** `facebook/bart-large-cnn`

### 🔍 Feature 2 — Zero-Hallucination Contextual Q&A
An extractive question-answering frame that parses student prompts strictly against the text boundary of the uploaded notes. If an answer cannot be explicitly derived from the context window, it returns low confidence, mitigating AI hallucination.
*   **Primary Engine:** `distilbert/distilbert-base-cased-distilled-squad`
*   **Payload Output:** Text Answer + Strict Probability Confidence Score.

### 🎴 Feature 3 — Dynamic Flashcard Generator
Converts the generated summaries into an interactive array of 5 distinct flip-animation active recall question-and-answer index cards managed dynamically via frontend state logic.

### 📊 Feature 4 — Kaggle-Powered Placement Suggestions (Core Pipeline)
Instead of serving static responses, the application performs an edge-level extraction on the note topic, maps it to its relative corporate domain (`Sci&Tech`, `Comm&Mgmt`, or `Others`), matches it against real campus recruitment data, and outputs an actionable, profile-oriented career trajectory.
