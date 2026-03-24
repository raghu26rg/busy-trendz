package com.example.ecommerce.controller;

import com.example.ecommerce.dto.ChangePasswordRequest;
import com.example.ecommerce.dto.ProfileResponse;
import com.example.ecommerce.dto.UpdateProfileRequest;
import com.example.ecommerce.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class UserController {

  private final UserService userService;

  public UserController(UserService userService) {
    this.userService = userService;
  }

  @GetMapping("/profile")
  public ResponseEntity<ProfileResponse> profile() {
    return ResponseEntity.ok(userService.getProfile());
  }

  @PutMapping("/profile")
  public ResponseEntity<ProfileResponse> updateProfile(@Valid @RequestBody UpdateProfileRequest req) {
    return ResponseEntity.ok(userService.updateProfile(req));
  }

  @PutMapping("/change-password")
  public ResponseEntity<Void> changePassword(@Valid @RequestBody ChangePasswordRequest req) {
    userService.changePassword(req);
    return ResponseEntity.noContent().build();
  }
}

