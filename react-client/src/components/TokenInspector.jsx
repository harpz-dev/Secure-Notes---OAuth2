import React from 'react';

const PERMISSION_DETAILS = {
    'notes.read': 'Read and display notes',
    'notes.write': 'Create and edit notes',
    'notes.delete': 'Delete notes',
    'notes.key': 'Retrieve the encryption key',
};

function formatDate(timestamp) {
    if (!timestamp) return 'Not included';

    return new Date(timestamp * 1000).toLocaleString();
}

function DetailRow({ label, value }) {
    return (
        <div className="security-detail-row">
            <span>{label}</span>
            <strong>{value || 'Not included'}</strong>
        </div>
    );
}

export default function TokenInspector({ decodedToken, onLogout }) {
    const scopes = Array.isArray(decodedToken?.scope)
        ? decodedToken.scope
        : decodedToken?.scope
            ? decodedToken.scope.split(' ')
            : [];

    const audience = Array.isArray(decodedToken?.aud)
        ? decodedToken.aud.join(', ')
        : decodedToken?.aud;

    return (
        <div className="card session-card">
            <div className="session-bar">
                <h3>Active Session</h3>
                <button className="btn btn-danger-outline btn-sm" onClick={onLogout}>
                    Log Out
                </button>
            </div>

            {decodedToken && (
                <div className="security-sections">
                    <details>
                        <summary>Session Details</summary>
                        <div className="security-details-content">
                            <DetailRow label="User ID" value={decodedToken.sub} />
                            <DetailRow label="Client ID" value="secure-notes-client" />
                            <DetailRow label="Grant type" value="Authorization Code" />
                            <DetailRow label="Token type" value="Bearer" />
                            <DetailRow label="Issuer" value={decodedToken.iss} />
                            <DetailRow label="Audience" value={audience} />
                            <DetailRow label="Audience validation" value="Not configured" />
                            <DetailRow label="Issued at" value={formatDate(decodedToken.iat)} />
                            <DetailRow label="Expires at" value={formatDate(decodedToken.exp)} />
                            <DetailRow label="PKCE method" value="S256 (SHA-256)" />
                        </div>
                    </details>

                    <details>
                        <summary>Granted Permissions</summary>
                        <div className="security-details-content">
                            {scopes.length > 0 ? (
                                scopes.map((scope) => (
                                    <div className="security-permission" key={scope}>
                                        <div>
                                            <strong>{scope}</strong>
                                            <p>{PERMISSION_DETAILS[scope] || 'Granted OAuth scope'}</p>
                                        </div>
                                        <span>Granted</span>
                                    </div>
                                ))
                            ) : (
                                <p className="security-note">No scopes were included in this token.</p>
                            )}
                        </div>
                    </details>

                    <details>
                        <summary>Encryption Details</summary>
                        <div className="security-details-content">
                            <DetailRow label="Algorithm" value="AES-GCM" />
                            <DetailRow label="Key size" value="256-bit (32 bytes)" />
                            <DetailRow label="IV size" value="96-bit (12 bytes)" />
                            <DetailRow label="Encryption and decryption" value="React client" />
                            <DetailRow label="Key storage" value="Authorization Server database" />
                            <DetailRow label="Key access" value="notes.key scope" />
                            <DetailRow label="Note storage" value="Encrypted data and IV on Resource Server" />
                            <p className="security-note">
                                The client encrypts notes before sending them to the Resource Server.
                                The Authorization Server stores each user's encryption key and returns
                                it to the client when the notes.key scope is granted.
                            </p>
                        </div>
                    </details>

                    <details>
                        <summary>Security Architecture</summary>
                        <div className="security-details-content">
                            <div className="architecture-item">
                                <strong>React Client</strong>
                                <p>Starts the OAuth login flow, uses PKCE, manages tokens, and encrypts or decrypts notes.</p>
                            </div>
                            <div className="architecture-item">
                                <strong>Authorization Server</strong>
                                <p>Authenticates users, manages consent, issues tokens, and stores encryption keys.</p>
                            </div>
                            <div className="architecture-item">
                                <strong>Resource Server</strong>
                                <p>Validates access tokens, checks scopes, and stores encrypted notes.</p>
                            </div>
                        </div>
                    </details>

                    <details className="jwt-details">
                        <summary>View Decoded Token Claims</summary>
                        <div className="security-details-content">
                            <pre className="json-preview">
                                {JSON.stringify(decodedToken, null, 2)}
                            </pre>
                        </div>
                    </details>
                </div>
            )}
        </div>
    );
}
