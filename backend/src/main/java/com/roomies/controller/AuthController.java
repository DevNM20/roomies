package com.roomies.controller;

import com.roomies.dto.AuthDto;
import com.roomies.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthDto.AuthResponse> register(@Valid @RequestBody AuthDto.RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthDto.AuthResponse> login(@Valid @RequestBody AuthDto.LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    /**
     * Returns the Google OAuth2 login URL.
     * The frontend should redirect the user to this URL to start the Google sign-in flow.
     * After Google authenticates, the user is redirected back to:
     *   {frontendUrl}/oauth2/callback?token=...&userId=...&name=...&email=...
     */
    @GetMapping("/oauth2/urls")
    public ResponseEntity<Map<String, String>> getOAuthUrls() {
        return ResponseEntity.ok(Map.of(
            "google", "/oauth2/authorization/google"
        ));
    }
}
