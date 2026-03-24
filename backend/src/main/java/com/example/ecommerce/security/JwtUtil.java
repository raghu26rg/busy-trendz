package com.example.ecommerce.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.JwtParser;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;
import java.util.List;

@Component
public class JwtUtil {

  private final Key signingKey;
  private final long expirationMs;
  private final String issuer;

  private final JwtParser parser;

  public JwtUtil(
      @Value("${app.jwt.secret}") String secret,
      @Value("${app.jwt.expiration-ms}") long expirationMs,
      @Value("${app.jwt.issuer}") String issuer
  ) {
    // For HS signing, secret must be long enough (>= 256-bit for HS256).
    this.signingKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    this.expirationMs = expirationMs;
    this.issuer = issuer;
    // Note: `parserBuilder()` is not available in all `jjwt` versions.
    // This `jjwt` version uses `Jwts.parser()` -> builder -> `.build()`.
    // We validate issuer manually during parsing.
    this.parser = Jwts.parser()
        .setSigningKey(signingKey)
        .build();
  }

  public String generateToken(String subject, List<String> roles) {
    Date now = new Date();
    Date exp = new Date(now.getTime() + expirationMs);

    return Jwts.builder()
        .issuer(issuer)
        .subject(subject)
        .claim("roles", roles)
        .issuedAt(now)
        .expiration(exp)
        .signWith(signingKey, SignatureAlgorithm.HS256)
        .compact();
  }

  public Claims parseClaims(String token) {
    Claims claims = parser.parseClaimsJws(token).getBody();
    if (issuer != null && !issuer.isBlank() && !issuer.equals(claims.getIssuer())) {
      throw new IllegalArgumentException("Invalid token issuer");
    }
    return claims;
  }
}

