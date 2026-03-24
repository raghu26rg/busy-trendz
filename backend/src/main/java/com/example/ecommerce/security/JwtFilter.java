package com.example.ecommerce.security;

import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

public class JwtFilter extends OncePerRequestFilter {

  private final JwtUtil jwtUtil;

  public JwtFilter(JwtUtil jwtUtil) {
    this.jwtUtil = jwtUtil;
  }

  @Override
  protected void doFilterInternal(
      HttpServletRequest request,
      HttpServletResponse response,
      FilterChain filterChain
  ) throws ServletException, IOException {
    String header = request.getHeader("Authorization");
    if (header == null || !header.startsWith("Bearer ")) {
      filterChain.doFilter(request, response);
      return;
    }

    // If the request contains a Bearer token, we should always parse it.
    // This avoids the "anonymous authentication prevents JWT parsing" issue.
    String token = header.substring("Bearer ".length());
    try {
      // If we've already authenticated with a non-anonymous principal, don't override it.
      var existingAuth = SecurityContextHolder.getContext().getAuthentication();
      if (existingAuth != null &&
          existingAuth.isAuthenticated() &&
          !(existingAuth instanceof AnonymousAuthenticationToken)) {
        filterChain.doFilter(request, response);
        return;
      }

      Claims claims = jwtUtil.parseClaims(token);

      String subject = claims.getSubject();
      Object rolesObj = claims.get("roles");

      List<String> roles = new ArrayList<>();
      if (rolesObj instanceof List<?> list) {
        for (Object r : list) {
          if (r != null) roles.add(String.valueOf(r));
        }
      }

      Collection<SimpleGrantedAuthority> authorities = roles.stream()
          .map(SimpleGrantedAuthority::new)
          .toList();

      UsernamePasswordAuthenticationToken auth =
          new UsernamePasswordAuthenticationToken(subject, null, authorities);

      SecurityContextHolder.getContext().setAuthentication(auth);
    } catch (Exception ignored) {
      SecurityContextHolder.clearContext();
    }

    filterChain.doFilter(request, response);
  }
}

