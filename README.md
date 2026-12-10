# Secure Notes Application

## Project Description

Secure Notes is a web application built to demonstrate OAuth 2.0 authentication and authorization using the Authorization Code flow with PKCE (Proof Key for Code Exchange).

The application has three main components:

- **React Client:** The frontend where users register, log in, manage permissions, and create and manage their notes.
- **Authorization Server:** A Spring Authorization Server that authenticates users, handles OAuth consent, manages encryption keys, and issues access tokens.
- **Resource Server:** A Spring Boot REST API that protects the notes endpoints, checks user permissions, and stores encrypted notes.

The main goal is to demonstrate how OAuth 2.0 can be used to separate authentication from resource access. It also includes client-side encryption so that the Resource Server stores encrypted note content instead of plaintext.

## Architecture Overview

The application uses the following OAuth 2.0 roles:

1. **Resource Owner (User):** The person who owns the notes and grants the client permission to access them.
2. **Client (React SPA):** Runs at `http://localhost:5173`. It is a public OAuth client, so it does not use a client secret. It uses PKCE when requesting access tokens.
3. **Authorization Server:** Runs at `http://localhost:9000`. It handles user authentication, consent, token issuance, and encryption-key management.
4. **Resource Server:** Runs at `http://localhost:8080`. It provides the notes API and validates access tokens before allowing requests.

![Architecture UML Diagram](diagrams/architecture-uml.png)

The application uses PostgreSQL for persistent data storage. User and authorization-related data are handled by the Authorization Server, while note data is managed by the Resource Server.

## OAuth 2.0 Authorization Flow

The application uses the OAuth 2.0 Authorization Code flow with PKCE and the S256 challenge method.

![Sequence Diagram](diagrams/oauth-sequence-diagram.png)

### Step-by-Step Flow

1. **Login:** The user clicks the login button in the React application.
2. **PKCE Generation:** The client generates a random code verifier and hashes it using SHA-256 to produce the code challenge.
3. **Authorization Request:** The browser is redirected to the Authorization Server's `/oauth2/authorize` endpoint. The request includes the client ID, requested scopes, redirect URI, and PKCE challenge.
4. **User Authentication:** The Authorization Server presents its login page and verifies the user's credentials. Passwords are stored as BCrypt hashes.
5. **User Consent:** The Authorization Server asks the user to approve the requested permissions.
6. **Authorization Code:** After approval, the Authorization Server redirects the browser back to the React application with an authorization code.
7. **Token Exchange:** The client sends the authorization code and original code verifier to the token endpoint.
8. **Token Issuance:** The Authorization Server verifies the PKCE challenge. If it matches, the server issues a signed JWT access token.
9. **Protected API Request:** The React application sends requests to the Resource Server with the access token in the `Authorization: Bearer` header.
10. **Token Validation:** The Resource Server validates the JWT signature and standard token properties using the Authorization Server's public signing keys.
11. **Authorization Checks:** The Resource Server checks the token scopes and verifies that the requested notes belong to the authenticated user.
12. **Response:** If the checks pass, the Resource Server returns the requested data.

## Scopes and Access Control

The application uses OAuth scopes to control what the client is allowed to do.

| Scope | Permission |
|---|---|
| `notes.read` | View notes |
| `notes.write` | Create and update notes |
| `notes.delete` | Delete notes |
| `notes.key` | Retrieve the user's encryption key |

These permissions are checked by the Resource Server before the corresponding operations are allowed. The application also uses method-level security checks on the notes API.

The user can manage the permissions granted to the client through the application. For example, removing `notes.key` prevents the client from retrieving the encryption key through the protected key endpoint.

Scopes control which operations the client can perform. They do not replace ownership checks: a user must still own a note before accessing or modifying it.

## Client-Side Note Encryption

The application uses the browser's Web Crypto API to encrypt and decrypt note content.

- **Algorithm:** AES-GCM
- **Key size:** 256 bits
- **IV size:** 12 bytes (96 bits)
- **Key generation:** A random key is generated for each user and stored by the Authorization Server.
- **Encryption and decryption:** Performed in the React client.

When a user creates or updates a note, the client encrypts its content before sending it to the Resource Server. The server stores the ciphertext and initialization vector rather than the plaintext.

When notes are retrieved, the client uses the encryption key to decrypt them locally.

The encryption key is retrieved from the Authorization Server through a protected endpoint that requires the `notes.key` scope.

This design means the Resource Server does not need access to the plaintext or encryption key to store and return notes. However, the Authorization Server does store the key, so it remains a trusted component and could access note contents. This is not end-to-end encryption against the Authorization Server.

## Security Mechanisms

The application includes the following security mechanisms:

### OAuth 2.0 and PKCE
- Uses the Authorization Code flow with PKCE for the React public client.
- Uses the S256 challenge method to protect the authorization code exchange.
- Avoids storing a client secret in browser code.
- Uses OAuth consent to let users approve the requested permissions.

### Authentication and Password Protection
- User authentication is handled by the Authorization Server.
- Passwords are hashed using BCrypt before being stored.
- The React client redirects users to the Authorization Server for normal OAuth login rather than handling their login credentials itself.

### JWT Access Tokens
- The Authorization Server issues signed JWT access tokens.
- The Resource Server validates token signatures using the Authorization Server's public keys.
- Token issuer and expiration are checked as part of JWT validation.
- The token subject identifies the authenticated user.
- The token scopes are used to determine the client's permissions.

### Scope-Based Authorization
- Separate scopes are used for reading, writing, deleting notes, and retrieving encryption keys.
- The Resource Server checks scopes at the endpoint and method levels.
- Requests without the required permission are rejected.

### Resource Ownership
- The user ID in the token is used to identify the current user.
- Notes are associated with their owner's user ID.
- The Resource Server checks ownership before allowing access to an individual note.
- This prevents one user from accessing or modifying another user's notes, even if they have the required scope.

### Client-Side Encryption
- Notes are encrypted in the browser using AES-256-GCM.
- A separate encryption key is maintained for each user.
- The Resource Server stores ciphertext and the IV, not plaintext.
- AES-GCM also provides authentication of the encrypted data, so modified ciphertext cannot be successfully decrypted.

### API and Session Protection
- The Resource Server requires bearer-token authentication for protected API requests.
- CORS is configured to allow requests from the React application.
- OAuth login and consent are handled by the Authorization Server.
- The React client keeps its access token in application memory rather than persistent browser storage.

## Running the Application

The application uses Docker Compose to start the backend services and PostgreSQL. The React client runs separately.

### 0. Environment Configuration

The Authorization Server requires an encryption key (KEK) to protect user AES encryption keys before storing them in the database.

Rename .env.example to .env in the project root (the same directory as docker-compose.yml).

Generate a 256-bit encryption key:

```openssl rand -base64 32```

Open .env and replace the placeholder with the generated key:

```
APP_CRYPTO_KEK_BASE64=your_generated_key_here
APP_CRYPTO_KEK_VERSION=v1
```


### 1. Start the backend services

From the project root, run:

```bash
docker-compose up --build
```

To remove the containers and persistent database volumes before starting again, use:

```bash
docker-compose down -v
docker-compose up --build
```

**Note:** Removing the volumes deletes the persisted database data, including registered users, encryption keys, and notes.

### 2. Start the React client

Open a separate terminal and navigate to the React client directory:

```bash
cd react-client
npm install
npm run dev
```

The application should then be available at:

`http://localhost:5173`

## Security Limitations

This project is a local demonstration of OAuth 2.0 and application-level security so there are a few limitations:
- The application uses HTTP on localhost. A real deployment would use HTTPS to protect credentials, authorization codes, tokens, and encryption keys in transit.
- The Authorization Server stores each user's encryption key. This means encryption protects note contents from the Resource Server, but not from the Authorization Server (which is assumed to be trusted). In a different architecture, this key management function could be handled by a separate trusted Key Distribution Center (KDC).
- The Resource Server validates JWTs locally. Removing a permission or changing consent does not automatically invalidate an access token that has already been issued. Existing tokens can remain valid until they expire.
- The security of client-side encryption ultimately depends on the security of the browser and the React application. A compromised/malicious client could leak plaintext and encryption keys to an attacker while the application is running.
