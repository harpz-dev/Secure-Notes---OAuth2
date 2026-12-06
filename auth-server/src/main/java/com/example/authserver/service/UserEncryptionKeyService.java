package com.example.authserver.service;

import com.example.authserver.model.UserEncryptionKey;
import com.example.authserver.repository.UserEncryptionKeyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;

@Service
public class UserEncryptionKeyService {

    private final UserEncryptionKeyRepository keyRepository;
    private final SecureRandom secureRandom = new SecureRandom();

    public UserEncryptionKeyService(UserEncryptionKeyRepository keyRepository) {
        this.keyRepository = keyRepository;
    }

    @Transactional
    public byte[] getOrCreateKey(String userId) {
        return keyRepository.findById(userId)
                .map(UserEncryptionKey::getEncryptionKey)
                .orElseGet(() -> generateKey(userId));
    }

    private byte[] generateKey(String userId) {
        byte[] key = new byte[32];
        secureRandom.nextBytes(key);

        UserEncryptionKey encryptionKey = new UserEncryptionKey(userId, key);

        keyRepository.save(encryptionKey);

        return key;
    }
}
