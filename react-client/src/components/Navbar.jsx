import React from "react";

export default function Navbar({ darkMode, onToggleTheme }) {
    return (
        <header className="app-header">
            <div>
                <h1>Secure Notes</h1>
                <p>OAuth 2.0 PKCE Demo Application</p>
            </div>
            <button className="btn btn-secondary" onClick={onToggleTheme}>
                {darkMode ? "Light Mode" : "Dark Mode"}
            </button>
        </header>
    );
}
