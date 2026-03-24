package com.example.ecommerce.security;

import com.example.ecommerce.service.AuthService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;
import java.util.Collection;

@Component
public class OAuth2AuthenticationSuccessHandler implements AuthenticationSuccessHandler {

  private final AuthService authService;
  private final String frontendBaseUrl;

  public OAuth2AuthenticationSuccessHandler(
      AuthService authService,
      @Value("${app.frontend.base-url}") String frontendBaseUrl
  ) {
    this.authService = authService;
    this.frontendBaseUrl = frontendBaseUrl;
  }

  @Override
  public void onAuthenticationSuccess(
      HttpServletRequest request,
      HttpServletResponse response,
      Authentication authentication
  ) throws IOException, ServletException {
    OAuth2User oauth2User = (OAuth2User) authentication.getPrincipal();
    String token = authService.loginOrRegisterOAuth2User(oauth2User);

    // Redirect to frontend and let it store token.
    String redirectUrl = UriComponentsBuilder
        .fromUriString(frontendBaseUrl + "/oauth2/callback")
        .queryParam("token", token)
        .build()
        .toUriString();

    response.sendRedirect(redirectUrl);
  }
}

