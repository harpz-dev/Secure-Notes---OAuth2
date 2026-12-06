import { generateRandomString, generateCodeChallenge } from "./pkce";
import { encryptNote, decryptNote } from "./cryptoService";

const AUTH_SERVER_URL = "http://localhost:9000";
const RESOURCE_SERVER_URL = "http://localhost:8080";
const CLIENT_ID = "secure-notes-client";
const REDIRECT_URI = "http://localhost:5173/callback";
const DEFAULT_SCOPES = [
  "notes.read",
  "notes.write",
  "notes.delete",
  "notes.key",
];

const AUTHORIZED_APPLICATIONS_URL = `${AUTH_SERVER_URL}/api/authorized-applications/secure-notes`;

export async function registerUser(username, email, password) {
  const response = await fetch(`${AUTH_SERVER_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email, password }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Registration failed");
  }
  return data;
}

export async function initiateLogin(scopes = DEFAULT_SCOPES) {
  const codeVerifier = generateRandomString(64);
  const codeChallenge = await generateCodeChallenge(codeVerifier);
  const state = generateRandomString(32);

  sessionStorage.setItem("code_verifier", codeVerifier);
  sessionStorage.setItem("oauth_state", state);

  const authUrl = new URL(`${AUTH_SERVER_URL}/oauth2/authorize`);
  authUrl.searchParams.append("response_type", "code");
  authUrl.searchParams.append("client_id", CLIENT_ID);
  authUrl.searchParams.append("redirect_uri", REDIRECT_URI);
  authUrl.searchParams.append("scope", ["openid", ...scopes].join(" "));
  authUrl.searchParams.append("state", state);
  authUrl.searchParams.append("code_challenge", codeChallenge);
  authUrl.searchParams.append("code_challenge_method", "S256");

  window.location.href = authUrl.toString();
}

export async function handleCallback(code, returnedState) {
  const savedState = sessionStorage.getItem("oauth_state");
  const codeVerifier = sessionStorage.getItem("code_verifier");

  if (!returnedState || returnedState !== savedState) {
    throw new Error("CSRF State verification failed!");
  }

  const payload = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: CLIENT_ID,
    code: code,
    redirect_uri: REDIRECT_URI,
    code_verifier: codeVerifier,
  });

  const response = await fetch(`${AUTH_SERVER_URL}/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: payload,
  });

  if (!response.ok) {
    throw new Error("Token exchange failed");
  }

  const data = await response.json();
  sessionStorage.removeItem("code_verifier");
  sessionStorage.removeItem("oauth_state");
  return data.access_token;
}

export function parseJwt(token) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map(function (c) {
          return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join(""),
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

export async function fetchUserNotes(accessToken, encryptionKey) {
  const response = await fetch(`${RESOURCE_SERVER_URL}/api/notes`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText}`);
  }

  const encryptedNotes = await response.json();

  // Without the encryption key, return the encrypted notes as they are.
  if (!encryptionKey) {
    return encryptedNotes;
  }

  return Promise.all(
    encryptedNotes.map(async (note) => {
      const decryptedData = await decryptNote(note, encryptionKey);

      return {
        ...note,
        title: decryptedData.title,
        content: decryptedData.content,
      };
    }),
  );
}

export async function createNote(accessToken, title, content, encryptionKey) {
  const encryptedNote = await encryptNote({ title, content }, encryptionKey);

  const response = await fetch(`${RESOURCE_SERVER_URL}/api/notes`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(encryptedNote),
  });

  if (!response.ok) {
    throw new Error(`Creation failed with HTTP ${response.status}`);
  }

  return await response.json();
}

export async function updateNote(
  accessToken,
  noteId,
  title,
  content,
  encryptionKey,
) {
  const encryptedNote = await encryptNote({ title, content }, encryptionKey);

  const response = await fetch(`${RESOURCE_SERVER_URL}/api/notes/${noteId}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(encryptedNote),
  });

  if (!response.ok) {
    throw new Error(`Update failed with HTTP ${response.status}`);
  }

  return await response.json();
}

export async function deleteNote(accessToken, noteId) {
  const response = await fetch(`${RESOURCE_SERVER_URL}/api/notes/${noteId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Deletion failed with HTTP ${response.status}`);
  }
}

// read the CSRF token from Spring Security.
function getCsrfTokenFromCookie() {
  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith("XSRF-TOKEN="));

  return cookie
    ? decodeURIComponent(cookie.substring("XSRF-TOKEN=".length))
    : null;
}

// retrieve the current permissions granted to Secure Notes.
export async function getAuthorizedScopes() {
  const response = await fetch(AUTHORIZED_APPLICATIONS_URL, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(`Could not retrieve permissions (HTTP ${response.status})`);
  }

  return await response.json();
}

// update perms for Secure Notes
export async function updateAuthorizedScopes(scopes) {
  // GET request initializes the CSRF cookie (if doesnt exist yet)
  await getAuthorizedScopes();

  const csrfToken = getCsrfTokenFromCookie();

  if (!csrfToken) {
    throw new Error(
      "Could not obtain the CSRF token. Please refresh and try again.",
    );
  }

  const response = await fetch(AUTHORIZED_APPLICATIONS_URL, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": csrfToken,
    },
    body: JSON.stringify({ scopes }),
  });

  if (!response.ok) {
    throw new Error(`Could not update permissions (HTTP ${response.status})`);
  }

  return await response.json();
}

// Revoke Secure Notes' authorization.
export async function revokeAuthorizedApplication() {
  await getAuthorizedScopes();

  const csrfToken = getCsrfTokenFromCookie();

  if (!csrfToken) {
    throw new Error(
      "Could not obtain the CSRF token. Please refresh and try again.",
    );
  }

  const response = await fetch(AUTHORIZED_APPLICATIONS_URL, {
    method: "DELETE",
    credentials: "include",
    headers: {
      "X-XSRF-TOKEN": csrfToken,
    },
  });

  if (!response.ok) {
    throw new Error(`Could not revoke authorization (HTTP ${response.status})`);
  }
}

export function logout() {
  sessionStorage.clear();
  // redirect to Spring Authorization Server logout to destroy JSESSIONID SSO session.
  window.location.href = `${AUTH_SERVER_URL}/logout`;
}
