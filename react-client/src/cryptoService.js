const AUTH_SERVER_URL = "http://localhost:9000";

// Convert a Uint8Array to Base64 without exceeding JavaScript's
// function argument limit for larger arrays.
function toBase64(bytes) {
  let binary = "";
  const chunkSize = 0x8000;

  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }

  return btoa(binary);
}

// Convert Base64 back into a Uint8Array.
function fromBase64(value) {
  return Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
}

// Retrieve the current user's encryption key from the Authorization Server.
export async function fetchEncryptionKey(accessToken) {
  const response = await fetch(`${AUTH_SERVER_URL}/api/keys/me`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Encryption key retrieval failed: HTTP ${response.status}`);
  }

  const data = await response.json();

  // Decode the Base64 key returned by the Authorization Server.
  const binaryKey = fromBase64(data.key);

  // Import the raw key for AES-256-GCM operations.
  return await crypto.subtle.importKey(
    "raw",
    binaryKey,
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"],
  );
}

// Encrypt a note's title and content together.
export async function encryptNote(note, encryptionKey) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encodedNote = new TextEncoder().encode(JSON.stringify(note));

  const encrypted = await crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: iv,
    },
    encryptionKey,
    encodedNote,
  );

  return {
    encryptedData: toBase64(new Uint8Array(encrypted)),
    iv: toBase64(iv),
  };
}

// Decrypt a note returned by the Resource Server.
export async function decryptNote(note, encryptionKey) {
  const encryptedData = fromBase64(note.encryptedData);
  const iv = fromBase64(note.iv);

  const decrypted = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: iv,
    },
    encryptionKey,
    encryptedData,
  );

  return JSON.parse(new TextDecoder().decode(decrypted));
}
