package com.railflow.apigateway.filter;

import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Date;
import java.util.List;

import javax.crypto.SecretKey;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.util.AntPathMatcher;
import org.springframework.web.server.ServerWebExchange;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import reactor.core.publisher.Mono;

@Component
public class JwtAuthenticationFilter implements GlobalFilter, Ordered {

    private static final Logger log = LoggerFactory.getLogger(JwtAuthenticationFilter.class);
    private static final AntPathMatcher PATH_MATCHER = new AntPathMatcher();

    @Value("${jwt.secret}")
    private String secret;

    //: at the end tells if this property is missing, use an empty string as default
    @Value("${gateway.public-paths:}")
    private String publicPathsCsv;

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        if (request.getMethod() == HttpMethod.OPTIONS) {
            return chain.filter(exchange);
        }
        String path = request.getURI().getPath();

        log.info(">>> GATEWAY: incoming request | method={} | path={}",
                request.getMethod(), path);

        if (isPublic(path)) {
            log.info(">>> GATEWAY: path is PUBLIC — skipping auth check");
            return chain.filter(exchange);
        }

        String authHeader = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        log.info(">>> GATEWAY: hasHeader={} | startsWithBearer={} | headerPreview={}",
                authHeader != null,
                authHeader != null && authHeader.startsWith("Bearer "),
                authHeader != null && authHeader.length() > 20
                        ? authHeader.substring(0, 20) + "..."
                        : authHeader);

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            log.warn(">>> GATEWAY: REJECTED — missing or malformed Authorization header");
            return unauthorized(exchange, "Missing or malformed Authorization header");
        }

        String token = authHeader.substring(7);
        log.info(">>> GATEWAY: token length={} | secret length={} bytes | secret preview={}",
                token.length(),
                secret.getBytes(StandardCharsets.UTF_8).length,
                secret.length() > 15 ? secret.substring(0, 15) + "..." : secret);

        try {
            Claims claims = Jwts.parser()
                    .verifyWith(getSigningKey())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();

/*
 * Claims(Payload)
 {
  "sub": "john@example.com",
  "role": "ADMIN",
  "userId": 42,
  "iat": 1718000000,
  "exp": 1718086400
}
 */
            log.info(">>> GATEWAY: token parsed OK | subject={} | role={} | userId={} | exp={}",
                    claims.getSubject(),
                    claims.get("role"),
                    claims.get("userId"),
                    claims.getExpiration());

            if (claims.getExpiration().before(new Date())) {
                log.warn(">>> GATEWAY: REJECTED — token expired at {} (now={})",
                        claims.getExpiration(), new Date());
                return unauthorized(exchange, "Token expired");
            }

            log.info(">>> GATEWAY: token VALID — forwarding to backend");
            return chain.filter(exchange);

        } catch (Exception e) {
            log.error(">>> GATEWAY: REJECTED — token verification failed | exceptionType={} | message={}",
                    e.getClass().getSimpleName(), e.getMessage(), e);
            return unauthorized(exchange, "Invalid token: " + e.getMessage());
        }
    }

    private boolean isPublic(String path) {
        List<String> publicPaths = Arrays.asList(publicPathsCsv.split(","));
        for (String pattern : publicPaths) {
            String trimmed = pattern.trim();
            if (!trimmed.isEmpty() && PATH_MATCHER.match(trimmed, path)) {
                return true;
            }
        }
        return false;
    }

    private Mono<Void> unauthorized(ServerWebExchange exchange, String reason) {
        exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
        exchange.getResponse().getHeaders().add("X-Auth-Failure-Reason", reason);
        return exchange.getResponse().setComplete();
    }

    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    @Override
    public int getOrder() {
        return -100;
    }
}