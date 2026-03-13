package com.roomies.security;

import com.roomies.model.User;
import com.roomies.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * Handles the callback after Google authenticates the user.
 * 
 * Flow:
 * 1. User clicks "Sign in with Google" on the frontend
 * 2. Frontend redirects to /api/auth/oauth2/google
 * 3. Spring redirects to Google's consent screen
 * 4. Google authenticates and redirects back to /api/auth/oauth2/callback/google
 * 5. This handler fires — it creates or finds the user in our DB
 * 6. Generates a JWT and redirects back to the frontend with the token in the URL
 */
@Component
@RequiredArgsConstructor
public class OAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                         HttpServletResponse response,
                                         Authentication authentication) throws IOException {

        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();

        String email = oAuth2User.getAttribute("email");
        String name = oAuth2User.getAttribute("name");
        String picture = oAuth2User.getAttribute("picture");
        String googleId = oAuth2User.getAttribute("sub");

        // Find existing user or create a new one
        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null) {
            // First time signing in with Google — create account
            user = User.builder()
                    .email(email)
                    .name(name)
                    .profileImageUrl(picture)
                    .authProvider(User.AuthProvider.GOOGLE)
                    .oauthProviderId(googleId)
                    .build();
            user = userRepository.save(user);
        } else if (user.getAuthProvider() == User.AuthProvider.LOCAL) {
            // User exists with email/password — link their Google account
            user.setAuthProvider(User.AuthProvider.GOOGLE);
            user.setOauthProviderId(googleId);
            if (user.getProfileImageUrl() == null && picture != null) {
                user.setProfileImageUrl(picture);
            }
            userRepository.save(user);
        }

        // Generate JWT token
        String token = jwtUtil.generateToken(user.getId(), user.getEmail());

        // Redirect to frontend with the token
        // Frontend will extract the token from the URL query params on load
        String redirectUrl = frontendUrl + "/?token=" + token
                + "&userId=" + user.getId()
                + "&name=" + java.net.URLEncoder.encode(user.getName(), "UTF-8")
                + "&email=" + java.net.URLEncoder.encode(user.getEmail(), "UTF-8");

        getRedirectStrategy().sendRedirect(request, response, redirectUrl);
    }
}
