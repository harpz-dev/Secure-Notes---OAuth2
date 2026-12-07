package com.example.authserver.controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.server.authorization.OAuth2AuthorizationConsent;
import org.springframework.security.oauth2.server.authorization.OAuth2AuthorizationConsentService;
import org.springframework.security.oauth2.server.authorization.client.RegisteredClient;
import org.springframework.security.oauth2.server.authorization.client.RegisteredClientRepository;
import org.springframework.web.bind.annotation.*;

import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/authorized-applications")
public class AuthorizedApplicationsController {

    private static final String CLIENT_ID = "secure-notes-client";

    private static final Set<String> MANAGEABLE_SCOPES = Set.of(
            "notes.read",
            "notes.write",
            "notes.delete",
            "notes.key");

    private final OAuth2AuthorizationConsentService consentService;
    private final RegisteredClientRepository registeredClientRepository;

    public AuthorizedApplicationsController(
            OAuth2AuthorizationConsentService consentService,
            RegisteredClientRepository registeredClientRepository) {
        this.consentService = consentService;
        this.registeredClientRepository = registeredClientRepository;
    }

    @GetMapping("/secure-notes")
    public ConsentResponse getConsent(Authentication authentication) {
        RegisteredClient client = getClient();

        OAuth2AuthorizationConsent consent = consentService.findById(
                client.getId(), authentication.getName());

        Set<String> scopes = getGrantedScopes(consent);

        return new ConsentResponse(CLIENT_ID, scopes);
    }

    @PutMapping("/secure-notes")
    public ConsentResponse updateConsent(
            Authentication authentication,
            @RequestBody ConsentRequest request) {

        RegisteredClient client = getClient();

        if (request.scopes() == null ||
                !MANAGEABLE_SCOPES.containsAll(request.scopes())) {
            throw new IllegalArgumentException("Invalid scope selection.");
        }

        String username = authentication.getName();

        OAuth2AuthorizationConsent existingConsent = consentService.findById(client.getId(), username);

        // empty selection revokes entire consent
        if (request.scopes().isEmpty()) {
            consentService.remove(
                    OAuth2AuthorizationConsent.withId(client.getId(), username).build());

            return new ConsentResponse(CLIENT_ID, Set.of());
        }

        OAuth2AuthorizationConsent.Builder consentBuilder = OAuth2AuthorizationConsent.withId(client.getId(), username);

        // preserve the openID permission if it was previously granted (not using it for
        // the app)
        if (existingConsent != null &&
                existingConsent.getAuthorities().contains(
                        new SimpleGrantedAuthority("SCOPE_openid"))) {
            consentBuilder.authority(
                    new SimpleGrantedAuthority("SCOPE_openid"));
        }

        for (String scope : request.scopes()) {
            consentBuilder.authority(
                    new SimpleGrantedAuthority("SCOPE_" + scope));
        }

        consentService.save(consentBuilder.build());

        return new ConsentResponse(CLIENT_ID, request.scopes());
    }

    @DeleteMapping("/secure-notes")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void revokeConsent(Authentication authentication) {
        RegisteredClient client = getClient();

        consentService.remove(
                OAuth2AuthorizationConsent.withId(
                        client.getId(), authentication.getName()).build());
    }

    private RegisteredClient getClient() {
        RegisteredClient client = registeredClientRepository.findByClientId(CLIENT_ID);

        if (client == null) {
            throw new IllegalStateException("Secure Notes client was not found.");
        }

        return client;
    }

    private Set<String> getGrantedScopes(OAuth2AuthorizationConsent consent) {
        if (consent == null) {
            return Set.of();
        }

        return consent.getAuthorities().stream()
                .map(authority -> authority.getAuthority())
                .filter(authority -> authority.startsWith("SCOPE_notes."))
                .map(authority -> authority.substring("SCOPE_".length()))
                .collect(Collectors.toSet());
    }

    public record ConsentRequest(Set<String> scopes) {
    }

    public record ConsentResponse(String clientId, Set<String> scopes) {
    }
}