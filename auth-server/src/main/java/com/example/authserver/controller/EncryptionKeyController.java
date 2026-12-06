package com.example.authserver.controller;

import com.example.authserver.service.UserEncryptionKeyService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Base64;
import java.util.Map;

@RestController
@RequestMapping("/api/keys")
public class EncryptionKeyController {

    private final UserEncryptionKeyService keyService;

    public EncryptionKeyController(UserEncryptionKeyService keyService) {
        this.keyService = keyService;
    }

    @GetMapping("/me")
    public Map<String, String> getMyEncryptionKey(
            @AuthenticationPrincipal Jwt jwt) {

        String userId = jwt.getSubject();
        byte[] key = keyService.getOrCreateKey(userId);

        return Map.of(
                "key",
                Base64.getEncoder().encodeToString(key));
    }
}
