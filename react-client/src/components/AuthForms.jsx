import React from "react";
import { initiateLogin } from "../authService";

const AUTH_SERVER_URL = "http://localhost:9000";

export default function AuthForms() {
  const openRegistration = () => {
    window.location.href = `${AUTH_SERVER_URL}/register.html`;
  };

  return (
    <div className="card auth-card">
      <div style={{ textAlign: "center", padding: "16px 0" }}>
        <h3>Welcome to Secure Notes</h3>

        <p className="login-description">
          Sign in through the authorization server to access your notes.
        </p>

        <button className="btn btn-primary" onClick={() => initiateLogin()}>
          Continue to Login
        </button>

        <p style={{ marginTop: "18px" }}>Don't have an account?</p>

        <button className="btn btn-secondary" onClick={openRegistration}>
          Create Account
        </button>

        <p className="test-users">
          Test users: <code>alice</code> or <code>bob</code> · Password:{" "}
          <code>password123</code>
        </p>
      </div>
    </div>
  );
}
