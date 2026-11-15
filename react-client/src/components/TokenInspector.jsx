import React from 'react';

export default function TokenInspector({ decodedToken, onLogout }) {
    return (
        <div className="card" style={{ backgroundColor: '#f1f5f9' }}>
            <div className="session-bar">
                <h3 style={{ margin: 0 }}>Active Session</h3>
                <button className="btn btn-danger-outline btn-sm" onClick={onLogout}>
                    Log Out
                </button>
            </div>
            {decodedToken && (
                <div style={{ fontSize: '14px' }}>
                    <p style={{ margin: '4px 0' }}>
                        <strong>User Subject (sub):</strong> <code>{decodedToken.sub}</code>
                    </p>
                    <p style={{ margin: '4px 0' }}>
                        <strong>Scopes:</strong> <code>{decodedToken.scope}</code>
                    </p>
                    <details className="jwt-details" style={{ marginTop: '8px' }}>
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
