import React, { useState } from "react";
import { createNote } from "../authService";

export default function NoteForm({
  token,
  encryptionKey,
  onNoteCreated,
  onError,
}) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onError(null);

    createNote(token, title, content, encryptionKey)
      .then(() => {
        setTitle("");
        setContent("");
        onNoteCreated();
      })
      .catch((err) => onError("Failed to create note: " + err.message));
  };

  return (
    <div className="card note-form-card">
      <h3 className="form-heading">Add Note</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <input
            type="text"
            className="form-control"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <textarea
            className="form-control"
            placeholder="Content..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            required
          />
        </div>
        <button type="submit" className="btn btn-primary">
          Save Note
        </button>
      </form>
    </div>
  );
}
