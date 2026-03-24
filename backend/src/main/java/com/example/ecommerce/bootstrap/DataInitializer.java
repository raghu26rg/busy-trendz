package com.example.ecommerce.bootstrap;

import com.example.ecommerce.entity.AppRole;
import com.example.ecommerce.entity.User;
import com.example.ecommerce.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

@Configuration
public class DataInitializer {

  @Bean
  public CommandLineRunner initDefaultUsers(
      UserRepository userRepository,
      PasswordEncoder passwordEncoder
  ) {
    return args -> {
      // Default credentials (as required)
      ensureUser(
          userRepository,
          passwordEncoder,
          "admin",
          "admin@example.com",
          "password",
          AppRole.ROLE_ADMIN
      );
      ensureUser(
          userRepository,
          passwordEncoder,
          "user",
          "user@example.com",
          "password",
          AppRole.ROLE_USER
      );
    };
  }

  private void ensureUser(
      UserRepository userRepository,
      PasswordEncoder passwordEncoder,
      String username,
      String email,
      String rawPassword,
      AppRole role
  ) {
    Optional<User> existing = userRepository.findByUsername(username);
    if (existing.isPresent()) return;

    User u = new User();
    u.setUsername(username);
    u.setEmail(email);
    u.setPassword(passwordEncoder.encode(rawPassword));
    u.setRole(role);

    userRepository.save(u);
  }
}

