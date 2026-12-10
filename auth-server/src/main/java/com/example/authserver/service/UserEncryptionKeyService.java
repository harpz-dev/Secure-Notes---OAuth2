package com.example.authserver.service;

import com.example.authserver.model.UserEncryptionKey;
import com.example.authserver.repository.UserEncryptionKeyRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Cipher;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.security.GeneralSecurityException;
import java.security.SecureRandom;
import java.util.Base64;

// Referenced: https://dev.to/ibrahimgunduz34/protecting-sensitive-data-using-envelope-encryption-4o3c

@Service
public class UserEncryptionKeyService {

    private static final int AES_KEY_BYTES = 32;
    private static final int GCM_NONCE_BYTES = 12;
    private static final int GCM_TAG_BITS = 128;
    private static final String CIPHER = "AES/GCM/NoPadding";

    private final UserEncryptionKeyRepository keyRepository;
    private final SecureRandom secureRandom = new SecureRandom();
    private final SecretKey keyEncryptionKey;
    private final String keyVersion;

    public UserEncryptionKeyService(
            UserEncryptionKeyRepository keyRepository,
            @Value("${app.crypto.kek-base64:}") String kekBase64,
            @Value("${app.crypto.kek-version:v1}") String keyVersion) {
        this.keyRepository = keyRepository;
        this.keyVersion = keyVersion;

        if (kekBase64 == null || kekBase64.isBlank()) {
            throw new IllegalStateException(
                    "APP_CRYPTO_KEK_BASE64 must be configured with a Base64-encoded 32-byte key");
        }

        final byte[] kekBytes;
        try {
            kekBytes = Base64.getDecoder().decode(kekBase64);
        } catch (IllegalArgumentException ex) {
            throw new IllegalStateException("APP_CRYPTO_KEK_BASE64 not valid Base64", ex);
        }

        if (kekBytes.length != AES_KEY_BYTES) {
            throw new IllegalStateException("key-encryption key must decode to exactly 32 bytes");
        }
        if (keyVersion == null || keyVersion.isBlank()) {
            throw new IllegalStateException("app.crypto.kek-version cannot be blank");
        }

        this.keyEncryptionKey = new SecretKeySpec(kekBytes, "AES");
    }

    @Transactional
    public byte[] getOrCreateKey(String userId) {
        return keyRepository.findById(userId)
                .map(this::unwrapKey)
                .orElseGet(() -> generateAndStoreKey(userId));
    }

    private byte[] generateAndStoreKey(String userId) {
        byte[] dataKey = new byte[AES_KEY_BYTES];
        byte[] nonce = new byte[GCM_NONCE_BYTES];
        secureRandom.nextBytes(dataKey);
        secureRandom.nextBytes(nonce);

        byte[] wrappedKey = encrypt(dataKey, nonce, userId, keyVersion);
        keyRepository.save(new UserEncryptionKey(userId, wrappedKey, nonce, keyVersion));
        return dataKey;
    }

    private byte[] unwrapKey(UserEncryptionKey storedKey) {
        return decrypt(storedKey.getEncryptedKey(), storedKey.getNonce(),
                storedKey.getUserId(), storedKey.getKeyVersion());
    }

    private byte[] encrypt(byte[] data, byte[] nonce, String userId, String version) {
        try {
            Cipher cipher = Cipher.getInstance(CIPHER);
            cipher.init(Cipher.ENCRYPT_MODE, keyEncryptionKey,
                    new GCMParameterSpec(GCM_TAG_BITS, nonce));
            cipher.updateAAD(aad(userId, version));
            return cipher.doFinal(data);
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException("Could not encrypt the user's data-encryption key", ex);
        }
    }

    private byte[] decrypt(byte[] encryptedData, byte[] nonce, String userId, String version) {
        try {
            Cipher cipher = Cipher.getInstance(CIPHER);
            cipher.init(Cipher.DECRYPT_MODE, keyEncryptionKey,
                    new GCMParameterSpec(GCM_TAG_BITS, nonce));
            cipher.updateAAD(aad(userId, version));
            return cipher.doFinal(encryptedData);
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException(
                    "Could not unwrap the user's key. Check the KEK configuration and stored key integrity", ex);
        }
    }

    private byte[] aad(String userId, String version) {
        return (userId + ":" + version).getBytes(java.nio.charset.StandardCharsets.UTF_8);
    }
}
