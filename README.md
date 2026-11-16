# Secure Notes Application — OAuth 2.0 PKCE Architecture & Setup Guide

This repository contains a decoupled, enterprise-grade architecture for a **Secure Notes Application** implementing **OAuth 2.0 Authorization Code Grant with PKCE (Proof Key for Code Exchange)**.

---

## Architecture Overview

The system strictly decouples **Authentication** (Authorization Server) from **Resource Access** (Resource Server) across four OAuth 2.0 roles:

![Architecture UML Diagram](diagrams/architecture-uml.png)

### The 4 OAuth 2.0 Roles

1. **Resource Owner (User)**: The end user (`alice`, `bob`) who owns private notes in `notes_db` and grants permission to the client.
2. **OAuth 2.0 Public Client (React SPA)**: Runs on `http://localhost:5173`. Uses in-memory token storage and PKCE (S256 challenge/verifier) to safely request tokens without exposing a client secret.
3. **Authorization Server (Spring Authorization Server)**: Runs on `http://localhost:9000`. Authenticates users against `auth_db` using BCrypt password hashing, obtains consent, and issues signed **RS256 JWT Access Tokens**. Publishes public keys at `/oauth2/jwks`.
4. **Resource Server (Spring Boot REST API)**: Runs on `http://localhost:8080`. Serves notes from `notes_db`. Performs **local JWT signature verification** via JWKS, enforces scope permissions (`notes.read`, `notes.write`), and validates resource ownership (`sub == owner_id`).

---

## OAuth 2.0 PKCE Sequence Flow

The diagram below illustrates the 12-step authentication, authorization, token exchange, and protected API call sequence:

<img width="2048" height="1532" alt="image" src="https://github.com/user-attachments/assets/3054ccd5-0d2a-432c-bb0f-e1ce1c697623" />


### Step-by-Step Flow Breakdown

1. **User Initiates Login**: User clicks **Launch OAuth Login** in React SPA (`http://localhost:5173`).
2. **PKCE Challenge Generation**: React generates a 128-byte `code_verifier`, hashes it with SHA-256 (`code_challenge`), and redirects the browser to `GET http://localhost:9000/oauth2/authorize?response_type=code&client_id=secure-notes-client&code_challenge=...&code_challenge_method=S256&scope=notes.read%20notes.write`.
3. **Authentication**: Spring Authorization Server presents the `/login` form. The user submits credentials (`alice` / `password123`), which are checked against BCrypt hashes stored in `auth_db`.
4. **User Consent**: The Authorization Server presents the consent page requesting `notes.read`, `notes.write` and `notes.delete` permissions.
5. **Authorization Code Issued**: Upon user approval, the Authorization Server redirects the browser to `http://localhost:5173/callback?code=AUTHORIZATION_CODE`.
6. **Token Exchange (PKCE Verification)**: React sends a background `POST http://localhost:9000/oauth2/token` carrying the `code` and the original `code_verifier`.
7. **JWT Issuance**: The Authorization Server verifies `BASE64URL(SHA256(code_verifier)) == code_challenge`. If valid, it returns an **RS256 JWT Access Token**.
8. **Protected API Call**: React requests `GET http://localhost:8080/api/notes` with the header `Authorization: Bearer <JWT>`.
9. **Local Signature Check**: The Resource Server verifies the JWT signature using public keys fetched from `http://localhost:9000/oauth2/jwks` (no database calls to `auth_db`).
10. **Scope & Ownership Authorization**:
    - **Scope Check**: Verifies the token contains `notes.read`.
    - **Ownership Check**: Compares the token's `sub` claim (`alice-123`) against the note's `owner_id` (`alice-123`).
11. **Response**: The Resource Server returns the user's isolated notes in JSON.

---

## Security Summary

- **Public Client Protection (PKCE)**: Eliminates the need for embedded client secrets in browser JavaScript and thwarts authorization code interception attacks.
- **Database Isolation**: `auth_db` (users, passwords) and `notes_db` (resources, notes) are completely separated.
- **BCrypt Hashing**: Password hashes are salted using 10 log rounds (`$2a$10$...`) with custom salt protection per user.
- **Dual-Layer Access Control**:
  - **Scope-based**: Checks _what operations_ the client is granted (`notes.read`, `notes.write`, `notes.delete`).
  - **Resource Ownership**: Checks _which specific records_ the user owns (`sub == owner_id`).

---

## Quickstart Commands

```bash
# 1. Reset persistent PostgreSQL database volumes
docker-compose down -v

# 2. Build and launch all 4 microservices
docker-compose up --build
```

### Pre-seeded Accounts (Default Testing)

These were computed using bcrypt 10 rounds with predetermined salts using seed_generator.py in helper-scripts.

- **Alice**: `alice` / `password123` _(Notes: Alice Cryptanalysis Note, Alice Project Goals)_
- **Bob**: `bob` / `password123` _(Notes: Bob Secret Research)_
