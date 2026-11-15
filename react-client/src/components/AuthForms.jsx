import React, { useState } from 'react';
import { initiateLogin, registerUser } from '../authService';

export default function AuthForms({ onError, onSuccess }) {
    const [mode, setMode] = useState('login');
    const [regUsername, setRegUsername] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [regPassword, setRegPassword] = useState('');

    const handleRegister = (e) => {
        e.preventDefault();
        onError(null);
        onSuccess(null);
        registerUser(regUsername, regEmail, regPassword)
            .then(res => {
                onSuccess(`Account created for ${res.username} (ID: ${res.userId}). You can now log in.`);
                setRegUsername('');
                setRegEmail('');
                setRegPassword('');
                setMode('login');
            })
            .catch(err => onError('Registration failed: ' + err.message));
    };

    return (
        <div className="card">
            <div className="tab-group">
                <button
                    className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
                    onClick={() => setMode('login')}
                >
                    Log In (OAuth 2.0 PKCE)
                </button>
                <button
                    className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
                    onClick={() => setMode('register')}
                >
                    Register Account
                </button>
            </div>

            {mode === 'login' ? (
                <div style={{ textAlign: 'center', padding: '16px 0' }}>
                    <p style={{ color: '#475569', marginBottom: '20px', fontSize: '14px' }}>
                        Authenticates via Spring Authorization Server (Port 9000) using PKCE.
                    </p>
                    <button className="btn btn-primary" onClick={initiateLogin}>
                        Launch OAuth Login
                    </button>
                    <p style={{ fontSize: '12px', color: '#64748b', marginTop: '16px' }}>
                        Default test users: <code>alice</code> / <code>password123</code> or <code>bob</code> / <code>password123</code>
                    </p>
                </div>
            ) : (
                <form onSubmit={handleRegister}>
                    <h3 style={{ marginTop: 0, fontSize: '16px' }}>Register New User</h3>
                    <div className="form-group">
                        <label>Username</label>
                        <input
                            type="text"
                            className="form-control"
                            value={regUsername}
                            onChange={e => setRegUsername(e.target.value)}
                            placeholder="charlie"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            className="form-control"
                            value={regEmail}
                            onChange={e => setRegEmail(e.target.value)}
                            placeholder="charlie@example.com"
                        />
                    </div>
                    <div className="form-group" style={{ marginBottom: '20px' }}>
                        <label>Password</label>
                        <input
                            type="password"
                            className="form-control"
                            value={regPassword}
                            onChange={e => setRegPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                    </div>
                    <button type="submit" className="btn btn-success">
                        Create Account
                    </button>
                </form>
            )}
        </div>
    );
}
