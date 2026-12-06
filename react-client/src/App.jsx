import React, { useState, useEffect } from "react";
import {
  handleCallback,
  parseJwt,
  fetchUserNotes,
  logout,
} from "./authService";
import { fetchEncryptionKey } from "./cryptoService";
import Navbar from "./components/Navbar";
import AuthForms from "./components/AuthForms";
import TokenInspector from "./components/TokenInspector";
import NoteForm from "./components/NoteForm";
import NoteList from "./components/NoteList";
import "./App.css";

export default function App() {
  const [token, setToken] = useState(null);
  const [decodedToken, setDecodedToken] = useState(null);
  const [encryptionKey, setEncryptionKey] = useState(null);
  const [keyLoading, setKeyLoading] = useState(false);
  const [keyError, setKeyError] = useState(null);
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const retrieveEncryptionKey = async (accessToken) => {
    setKeyLoading(true);
    setKeyError(null);

    try {
      const key = await fetchEncryptionKey(accessToken);
      setEncryptionKey(key);
    } catch (err) {
      setKeyError("Encryption key retrieval failed: " + err.message);
    } finally {
      setKeyLoading(false);
    }
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get("code");
    const state = urlParams.get("state");

    if (code && state) {
      handleCallback(code, state)
        .then(async (accessToken) => {
          setToken(accessToken);
          setDecodedToken(parseJwt(accessToken));

          // The authorization code has been exchanged, so remove it
          // from the URL before attempting key retrieval.
          window.history.replaceState({}, document.title, "/");

          await retrieveEncryptionKey(accessToken);
        })
        .catch((err) => setError("Login Error: " + err.message));
    }
  }, []);

  const loadNotes = () => {
    if (!token || !encryptionKey) return;

    fetchUserNotes(token, encryptionKey)
      .then((data) => setNotes(data))
      .catch((err) => setError("API Error: " + err.message));
  };

  useEffect(() => {
    if (token && encryptionKey) loadNotes();
  }, [token, encryptionKey]);

  const handleLogout = () => {
    setToken(null);
    setDecodedToken(null);
    setEncryptionKey(null);
    setKeyLoading(false);
    setKeyError(null);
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

      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      {!token ? (
        <AuthForms onError={setError} onSuccess={setSuccessMsg} />
      ) : !encryptionKey ? (
        <div>
          {keyLoading ? (
            <p>Loading encryption key...</p>
          ) : keyError ? (
            <div className="alert alert-error">
              <strong>Error:</strong> {keyError}
              <br />
              <button
                className="btn btn-primary"
                onClick={() => retrieveEncryptionKey(token)}
              >
                Retry
              </button>
            </div>
          ) : (
            <p>Waiting for encryption key...</p>
          )}
        </div>
      ) : (
        <div>
          <TokenInspector decodedToken={decodedToken} onLogout={handleLogout} />
          <NoteForm
            token={token}
            encryptionKey={encryptionKey}
            onNoteCreated={loadNotes}
            onError={setError}
          />
          <NoteList
            notes={notes}
            token={token}
            encryptionKey={encryptionKey}
            onNotesUpdated={loadNotes}
            onError={setError}
          />
        </div>
      )}
    </div>
  );
}
