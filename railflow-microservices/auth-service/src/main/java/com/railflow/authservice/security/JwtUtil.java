package com.railflow.authservice.security;
 
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
 
import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
 
@Component
public class JwtUtil {
 
    @Value("${jwt.secret}")
    private String secret;
 
    @Value("${jwt.expiration}")
    private long expiration;
 
    private SecretKey getSigningKey() {
    	byte[] keyBytes=secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
    }
    //HMAC-SHA256(bytes,secretKey) where the whole encoded part is converted to BYTES
     
    public String generateToken(String email, String role, Long userId) {
        return Jwts.builder()
                .subject(email)
                .claim("role", role)
                .claim("userId", userId)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(getSigningKey()) // key saved as bytes internally
                .compact(); // HMAC cryptography happens here(builds + sign)
    }
 
    public String extractEmail(String token) {
        return getClaims(token).getSubject();
    }
 
    public String extractRole(String token) {
        return getClaims(token).get("role", String.class);
    }
 
    public Long extractUserId(String token) {
        return getClaims(token).get("userId", Long.class);
    }
 
    public boolean isValid(String token) {
        try {
            Claims claims = getClaims(token);
            return claims.getExpiration().after(new Date());
        } catch (Exception e) {
            return false;
        }
    }
    //Throws SignatureException when the token is tampered and it is catched in isValid and returns false;
    private Claims getClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}