import React, { useState } from 'react';
import { createNote } from '../authService';

export default function NoteForm({ token, onNoteCreated, onError }) {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        onError(null);
        createNote(token, title, content)
            .then(() => {
                setTitle('');
                setContent('');
                onNoteCreated();
            })
            .catch(err => onError('Failed to create note: ' + err.message));
    };

    return (
        <div className="card">
            <h3 style={{ marginTop: 0, fontSize: '16px' }}>Add Note</h3>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Title"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        required
                    />
                </div>
                <div className="form-group">
                    <textarea
                        className="form-control"
                        placeholder="Content..."
                        value={content}
                        onChange={e => setContent(e.target.value)}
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
