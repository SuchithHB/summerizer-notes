"use client";

import { useRef, useState } from "react";

interface NoteInputProps {
  notes: string;
  setNotes: (v: string) => void;
}

const SAMPLE_NOTE = `Database Management Systems (DBMS) is software that manages databases. It provides an interface for users and applications to interact with the data.

Key Concepts:
- Normalization: Process of organizing data to reduce redundancy. 1NF removes duplicate columns, 2NF removes partial dependencies, 3NF removes transitive dependencies.
- ACID Properties: Atomicity (all-or-nothing), Consistency (valid state), Isolation (transactions don't interfere), Durability (committed data persists).
- Indexing: Data structure to speed up queries. B-tree and Hash indexes are most common.
- Transactions: A unit of work that must be completed entirely or rolled back.
- SQL Joins: INNER JOIN (matching rows), LEFT JOIN (all from left + matches), RIGHT JOIN, FULL OUTER JOIN.
- Keys: Primary key (unique identifier), Foreign key (links tables), Candidate key (could be primary).`;

export default function NoteInput({ notes, setNotes }: NoteInputProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Upload failed");

      setUploadedFile(data.fileName);
      if (data.text) setNotes(data.text);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      setUploadError(msg);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="note-input-container">
      <div className="note-input-header">
        <div className="note-input-title-row">
          <span className="note-icon">📝</span>
          <h2 className="note-input-title">Your Study Notes</h2>
        </div>
        <div className="note-input-actions">
          <button
            className="btn-ghost"
            onClick={() => setNotes(SAMPLE_NOTE)}
            title="Load sample DBMS notes"
          >
            Load Sample
          </button>
          <button
            className="btn-ghost"
            onClick={() => setNotes("")}
            title="Clear notes"
          >
            Clear
          </button>
          <label className={`btn-upload ${uploading ? "uploading" : ""}`}>
            {uploading ? (
              <>
                <span className="upload-spinner">⟳</span> Uploading…
              </>
            ) : (
              <>
                <span>⬆</span> Upload File
              </>
            )}
            <input
              ref={fileRef}
              type="file"
              accept=".txt,.md,.pdf"
              className="hidden-input"
              onChange={handleFileChange}
              disabled={uploading}
            />
          </label>
        </div>
      </div>

      {uploadedFile && (
        <div className="upload-success">
          ✅ <strong>{uploadedFile}</strong> saved to Supabase storage
        </div>
      )}
      {uploadError && (
        <div className="upload-error">
          ❌ {uploadError}
        </div>
      )}

      <textarea
        className="notes-textarea"
        placeholder="Paste your study notes here… or click 'Load Sample' to try with DBMS notes."
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={10}
      />

      <div className="notes-wordcount">
        {notes.trim().length > 0
          ? `${notes.trim().split(/\s+/).length} words`
          : "Type or paste notes above to get started"}
      </div>
    </div>
  );
}
