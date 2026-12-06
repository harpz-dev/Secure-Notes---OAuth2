package com.example.authserver.repository;

import com.example.authserver.model.UserEncryptionKey;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserEncryptionKeyRepository
        extends JpaRepository<UserEncryptionKey, String> {
}
