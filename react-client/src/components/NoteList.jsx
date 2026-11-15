import React from 'react';
import { deleteNote } from '../authService';

export default function NoteList({ notes, token, onNotesUpdated, onError }) {
    const handleDelete = (id) => {
        onError(null);
        deleteNote(token, id)
            .then(() => onNotesUpdated())
            .catch(err => onError('Delete failed: ' + err.message + ' (Scope notes.delete required)'));
    };

    return (
        <div>
            <h2 style={{ fontSize: '18px', marginBottom: '16px' }}>My Notes ({notes.length})</h2>
            {notes.map(note => (
                <div key={note.id} className="note-card">
                    <h3>{note.title}</h3>
                    <p>{note.content}</p>
                    <div className="note-footer">
                        <span>Owner ID: <code>{note.ownerId}</code></span>
                        <button
                            className="btn-danger-outline"
                            onClick={() => handleDelete(note.id)}
                        >
                            Delete Note
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
