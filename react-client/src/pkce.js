// Cryptographic Helper functions for OAuth 2.0 PKCE (RFC 7636)

export function generateRandomString(length = 64) {
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
    const values = crypto.getRandomValues(new Uint8Array(length));
    return values.reduce((acc, x) => acc + possible[x % possible.length], '');
}

export async function generateCodeChallenge(v) {
    const encoder = new TextEncoder();
    const data = encoder.encode(v);
    const hashed = await crypto.subtle.digest('SHA-256', data);
    return base64urlencode(hashed);
}

function base64urlencode(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    let str = '';
    for (let i = 0; i < bytes.byteLength; i++) {
        str += String.fromCharCode(bytes[i]);
    }
    return btoa(str)
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
}
