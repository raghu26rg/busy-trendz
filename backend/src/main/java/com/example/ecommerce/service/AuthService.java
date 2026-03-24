package com.example.ecommerce.service;

import com.example.ecommerce.dto.AuthResponse;
import com.example.ecommerce.dto.LoginRequest;
import com.example.ecommerce.dto.RegisterRequest;
import com.example.ecommerce.entity.AppRole;
import com.example.ecommerce.entity.User;
import com.example.ecommerce.repository.UserRepository;
import com.example.ecommerce.security.JwtUtil;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class AuthService {

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  private final JwtUtil jwtUtil;

  public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
    this.jwtUtil = jwtUtil;
  }

  public AuthResponse register(RegisterRequest req) {
    if (userRepository.existsByUsername(req.getUsername())) {
      throw new IllegalArgumentException("Username already exists");
    }
    if (userRepository.existsByEmail(req.getEmail())) {
      throw new IllegalArgumentException("Email already exists");
    }

    User u = new User();
    u.setUsername(req.getUsername());
    u.setEmail(req.getEmail());
    u.setPassword(passwordEncoder.encode(req.getPassword()));
    u.setRole(AppRole.ROLE_USER); // default role for normal registration

    userRepository.save(u);

    String token = jwtUtil.generateToken(u.getUsername(), List.of(u.getRole().name()));
    return new AuthResponse(token);
  }

  public AuthResponse login(LoginRequest req) {
    User u = userRepository.findByUsername(req.getUsername())
        .orElseThrow(() -> new IllegalArgumentException("Invalid username or password"));

    if (!passwordEncoder.matches(req.getPassword(), u.getPassword())) {
      throw new IllegalArgumentException("Invalid username or password");
    }

    String token = jwtUtil.generateToken(u.getUsername(), List.of(u.getRole().name()));
    return new AuthResponse(token);
  }

  /**
   * Google OAuth2 callback: create or fetch user, then return a JWT for the frontend.
   * (Frontend will store token in localStorage.)
   */
  public String loginOrRegisterOAuth2User(OAuth2User oauth2User) {
    String email = (String) oauth2User.getAttribute("email");
    String name = (String) oauth2User.getAttribute("name");

    if (email == null || email.isBlank()) {
      throw new IllegalArgumentException("Google did not return an email");
    }

    User u = userRepository.findByEmail(email).orElse(null);
    if (u == null) {
      u = new User();
      u.setEmail(email);

      String base = (name != null && !name.isBlank()) ? name : email;
      String username = base.replaceAll("\\s+", "").toLowerCase();
      if (username.length() < 3) username = "user" + UUID.randomUUID().toString().substring(0, 6);

      // ensure unique username
      String uniqueUsername = username;
      int i = 1;
      while (userRepository.existsByUsername(uniqueUsername)) {
        uniqueUsername = username + i;
        i++;
      }

      u.setUsername(uniqueUsername);
      u.setRole(AppRole.ROLE_USER);
      // Entity requires non-null password; for OAuth users we store a random BCrypt hash.
      u.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));

      userRepository.save(u);
    }

    return jwtUtil.generateToken(u.getUsername(), List.of(u.getRole().name()));
  }
}

