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

    @Column(name = "encryption_key", nullable = false, columnDefinition = "bytea")
    private byte[] encryptionKey;

    public UserEncryptionKey() {
    }

    public UserEncryptionKey(String userId, byte[] encryptionKey) {
        this.userId = userId;
        this.encryptionKey = encryptionKey;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public byte[] getEncryptionKey() {
        return encryptionKey;
    }

    public void setEncryptionKey(byte[] encryptionKey) {
        this.encryptionKey = encryptionKey;
    }
}
