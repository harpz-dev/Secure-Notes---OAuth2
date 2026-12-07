import React, { useState } from "react";
import { deleteNote, updateNote } from "../authService";

export default function NoteList({
  notes,
  token,
  encryptionKey,
  onNotesUpdated,
  onError,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");

  const startEditing = (note) => {
    setEditingId(note.id);
    setEditTitle(note.title);
    setEditContent(note.content);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditTitle("");
    setEditContent("");
  };

  const handleSaveEdit = (id) => {
    onError(null);

    updateNote(token, id, editTitle, editContent, encryptionKey)
      .then(() => {
        setEditingId(null);
        onNotesUpdated();
      })
      .catch((err) =>
        onError(
          "Update failed: " + err.message + " (Scope notes.write required)",
        ),
      );
  };

  const handleDelete = (id) => {
    onError(null);

    deleteNote(token, id)
      .then(() => onNotesUpdated())
      .catch((err) =>
        onError(
          "Delete failed: " + err.message + " (Scope notes.delete required)",
        ),
      );
  };

  return (
    <div className="notes-section">
      <h2 className="notes-heading">My Notes ({notes.length})</h2>
      {notes.length === 0 && (
        <p className="empty-notes">No notes yet. Add one above to get started.</p>
      )}

      {notes.map((note) => (
        <div key={note.id} className="note-card">
          {editingId === note.id ? (
            <div>
              <div className="form-group" style={{ marginBottom: "10px" }}>
                <input
                  type="text"
                  className="form-control"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="Note Title"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: "12px" }}>
                <textarea
                  className="form-control"
                  rows="3"
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  placeholder="Note Content"
                  required
                />
              </div>

              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => handleSaveEdit(note.id)}
                >
                  Save Changes
                </button>

                <button
                  className="btn btn-secondary btn-sm"
                  onClick={cancelEditing}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div>
              {encryptionKey ? (
                <>
                  <h3 className="note-title">{note.title}</h3>
                  <p>{note.content}</p>
                </>
              ) : (
                <div>
                  <h3 className="note-title">Encrypted Note</h3>

                  <p>
                    <strong>Encrypted Data:</strong>
                  </p>
                  <pre
                    style={{
                      whiteSpace: "pre-wrap",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {note.encryptedData}
                  </pre>

                  <p>
                    <strong>Initialization Vector (IV):</strong>
                  </p>
                  <pre
                    style={{
                      whiteSpace: "pre-wrap",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {note.iv}
                  </pre>
                </div>
              )}

              <div className="note-footer">
                <span>
                  Owner ID: <code>{note.ownerId}</code>
                </span>

                <div style={{ display: "flex", gap: "8px" }}>
                  {encryptionKey && (
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => startEditing(note)}
                    >
                      Edit
                    </button>
                  )}

                  <button
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => handleDelete(note.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
