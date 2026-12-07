import React from 'react';

export default function TokenInspector({ decodedToken, onLogout }) {
    return (
        <div className="card session-card">
            <div className="session-bar">
                <h3>Active Session</h3>
                <button className="btn btn-danger-outline btn-sm" onClick={onLogout}>
                    Log Out
                </button>
            </div>
            {decodedToken && (
                <div className="session-details">
                    <p>
                        <strong>User:</strong> <code>{decodedToken.sub}</code>
                    </p>
                    <p>
                        <strong>Scopes:</strong> <code>{decodedToken.scope}</code>
                    </p>
                    <details className="jwt-details">
                        <summary>View Decoded Token Claims</summary>
                        <pre className="json-preview">
                            {JSON.stringify(decodedToken, null, 2)}
                        </pre>
                    </details>
                </div>
            )}
        </div>
    );
}
