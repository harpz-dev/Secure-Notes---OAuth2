import React, { useState, useEffect } from 'react';
import { handleCallback, parseJwt, fetchUserNotes, logout } from './authService';
import Navbar from './components/Navbar';
import AuthForms from './components/AuthForms';
import TokenInspector from './components/TokenInspector';
import NoteForm from './components/NoteForm';
import NoteList from './components/NoteList';
import './App.css';

export default function App() {
    const [token, setToken] = useState(null);
    const [decodedToken, setDecodedToken] = useState(null);
    const [notes, setNotes] = useState([]);
    const [error, setError] = useState(null);
    const [successMsg, setSuccessMsg] = useState(null);

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        const state = urlParams.get('state');

        if (code && state) {
            handleCallback(code, state)
                .then(accessToken => {
                    setToken(accessToken);
                    setDecodedToken(parseJwt(accessToken));
                    window.history.replaceState({}, document.title, "/");
                })
                .catch(err => setError('OAuth Callback Error: ' + err.message));
        }
    }, []);

    const loadNotes = () => {
        if (!token) return;
        fetchUserNotes(token)
            .then(data => setNotes(data))
            .catch(err => setError('API Error: ' + err.message));
    };

    useEffect(() => {
        if (token) loadNotes();
    }, [token]);

    const handleLogout = () => {
        setToken(null);
        setDecodedToken(null);
        setNotes([]);
        setError(null);
        setSuccessMsg(null);
        logout();
    };

    return (
        <div className="app-container">
            <Navbar />

            {error && (
                <div className="alert alert-error">
                    <strong>Error:</strong> {error}
                </div>
            )}

            {successMsg && (
                <div className="alert alert-success">
                    {successMsg}
                </div>
            )}

            {!token ? (
                <AuthForms onError={setError} onSuccess={setSuccessMsg} />
            ) : (
                <div>
                    <TokenInspector decodedToken={decodedToken} onLogout={handleLogout} />
                    <NoteForm token={token} onNoteCreated={loadNotes} onError={setError} />
                    <NoteList notes={notes} token={token} onNotesUpdated={loadNotes} onError={setError} />
                </div>
            )}
        </div>
    );
}
