import React, { useState } from "react";
import { initiateLogin, registerUser } from "../authService";

export default function AuthForms({ onError, onSuccess }) {
  const [mode, setMode] = useState("login");
  const [regUsername, setRegUsername] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");

  const handleRegister = (e) => {
    e.preventDefault();
    onError(null);
    onSuccess(null);
    registerUser(regUsername, regEmail, regPassword)
      .then((res) => {
        onSuccess(
          `Account created for ${res.username} (ID: ${res.userId}). You can now log in.`,
        );
        setRegUsername("");
        setRegEmail("");
        setRegPassword("");
        setMode("login");
      })
      .catch((err) => onError("Registration failed: " + err.message));
  };

  return (
    <div className="card auth-card">
      <div className="tab-group">
        <button
          className={`tab-btn ${mode === "login" ? "active" : ""}`}
          onClick={() => setMode("login")}
        >
          Log In
        </button>
        <button
          className={`tab-btn ${mode === "register" ? "active" : ""}`}
          onClick={() => setMode("register")}
        >
          Create Account
        </button>
      </div>

      {mode === "login" ? (
        <div style={{ textAlign: "center", padding: "16px 0" }}>
          <p className="login-description">
            Sign in through the authorization server to access your notes.
          </p>
          <button className="btn btn-primary" onClick={() => initiateLogin()}>
            Continue to Login
          </button>
          <p className="test-users">
            Test users: <code>alice</code> or <code>bob</code> · Password:{" "}
            <code>password123</code>
          </p>
        </div>
      ) : (
        <form onSubmit={handleRegister}>
          <h3 className="form-heading">Create Account</h3>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              className="form-control"
              value={regUsername}
              onChange={(e) => setRegUsername(e.target.value)}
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
              onChange={(e) => setRegEmail(e.target.value)}
              placeholder="charlie@example.com"
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              className="form-control"
              value={regPassword}
              onChange={(e) => setRegPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Create Account
          </button>
        </form>
      )}
    </div>
  );
}
