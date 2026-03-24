package com.example.ecommerce.service;

import com.example.ecommerce.dto.ChangePasswordRequest;
import com.example.ecommerce.dto.ProfileResponse;
import com.example.ecommerce.dto.UpdateProfileRequest;
import com.example.ecommerce.entity.User;
import com.example.ecommerce.repository.UserRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Objects;

@Service
public class UserService {

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;

  public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
  }

  private User currentUser() {
    String username = SecurityContextHolder.getContext().getAuthentication().getName();
    return userRepository.findByUsername(username)
        .orElseThrow(() -> new IllegalArgumentException("User not found"));
  }

  public ProfileResponse getProfile() {
    User u = currentUser();
    ProfileResponse pr = new ProfileResponse();
    pr.setId(u.getId());
    pr.setUsername(u.getUsername());
    pr.setEmail(u.getEmail());
    pr.setRole(u.getRole().name());
    return pr;
  }

  public ProfileResponse updateProfile(UpdateProfileRequest req) {
    User u = currentUser();

    // Enforce uniqueness without falsely conflicting with the same account.
    if (!Objects.equals(u.getUsername(), req.getUsername()) && userRepository.existsByUsername(req.getUsername())) {
      throw new IllegalArgumentException("Username already exists");
    }
    if (!Objects.equals(u.getEmail(), req.getEmail()) && userRepository.existsByEmail(req.getEmail())) {
      throw new IllegalArgumentException("Email already exists");
    }

    u.setUsername(req.getUsername());
    u.setEmail(req.getEmail());
    userRepository.save(u);

    ProfileResponse pr = new ProfileResponse();
    pr.setId(u.getId());
    pr.setUsername(u.getUsername());
    pr.setEmail(u.getEmail());
    pr.setRole(u.getRole().name());
    return pr;
  }

  public void changePassword(ChangePasswordRequest req) {
    User u = currentUser();

    if (!passwordEncoder.matches(req.getOldPassword(), u.getPassword())) {
      throw new IllegalArgumentException("Old password is incorrect");
    }

    u.setPassword(passwordEncoder.encode(req.getNewPassword()));
    userRepository.save(u);
  }
}

