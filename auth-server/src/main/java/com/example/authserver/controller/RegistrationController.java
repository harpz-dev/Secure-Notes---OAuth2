package com.example.authserver.controller;

import com.example.authserver.model.UserEntity;
import com.example.authserver.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class RegistrationController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public RegistrationController(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody RegistrationRequest request) {
        if (request.username() == null || request.username().isBlank() ||
            request.password() == null || request.password().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Username and password are required."));
        }

        if (userRepository.existsByUsername(request.username())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", "Username is already taken."));
        }

        String email = (request.email() != null && !request.email().isBlank()) 
                ? request.email() 
                : request.username().toLowerCase() + "@example.com";

        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", "Email is already registered."));
        }

        // Generate stable unique user ID (e.g. usr_12345678)
        String userId = "usr_" + UUID.randomUUID().toString().substring(0, 8);
        String encodedPassword = passwordEncoder.encode(request.password());

        UserEntity newUser = new UserEntity(userId, request.username(), email, encodedPassword, true);
        userRepository.save(newUser);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "User registered successfully!",
                "userId", userId,
                "username", request.username()
        ));
    }

    public record RegistrationRequest(String username, String email, String password) {}
}
