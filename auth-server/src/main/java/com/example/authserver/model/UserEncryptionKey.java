package com.example.authserver.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "user_encryption_keys")
public class UserEncryptionKey {

    @Id
    @Column(name = "user_id", nullable = false)
    private String userId;

    // user AES-256 key wrapped with KEK.
    @Column(name = "encrypted_key", nullable = false, columnDefinition = "bytea")
    private byte[] encryptedKey;

    // fresh 96-bit AES-GCM nonce
    @Column(name = "nonce", nullable = false, columnDefinition = "bytea")
    private byte[] nonce;

    @Column(name = "key_version", nullable = false, length = 32)
    private String keyVersion;

    public UserEncryptionKey() {
    }

    public UserEncryptionKey(String userId, byte[] encryptedKey, byte[] nonce, String keyVersion) {
        this.userId = userId;
        this.encryptedKey = encryptedKey;
        this.nonce = nonce;
        this.keyVersion = keyVersion;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public byte[] getEncryptedKey() {
        return encryptedKey;
    }

    public void setEncryptedKey(byte[] encryptedKey) {
        this.encryptedKey = encryptedKey;
    }

    public byte[] getNonce() {
        return nonce;
    }

    public void setNonce(byte[] nonce) {
        this.nonce = nonce;
    }

    public String getKeyVersion() {
        return keyVersion;
    }

    public void setKeyVersion(String keyVersion) {
        this.keyVersion = keyVersion;
    }
}
