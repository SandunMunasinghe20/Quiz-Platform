package com.quiz.app.Service;

import com.quiz.app.DTO.AuthDTO;
import com.quiz.app.Entity.User;
import com.quiz.app.Exception.ResourceNotFoundException;
import com.quiz.app.Repository.UserRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.apache.coyote.BadRequestException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.SecretKey;
import java.util.Date;

@Service
@Slf4j
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    @Value("${jwt.secret}")
    public String secret;

    private final PasswordEncoder passwordEncoder;

    public AuthServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }


    @Override
    public String[] login(AuthDTO authDTO) {

        if (authDTO == null || authDTO.getEmail() == null || authDTO.getPassword() == null)
            throw new IllegalArgumentException("Required Data Missing");

        User user = userRepository.findByEmail(authDTO.getEmail()).orElseThrow(
                () -> new ResourceNotFoundException("User Not Found With This Email.")
        );

        if(!user.isVerified())
            throw new BadCredentialsException("Verify Your Email First");

        if (!passwordEncoder.matches(authDTO.getPassword(), user.getPassword()))
            throw new BadCredentialsException("Invalid password");

        return new String[] {
                generateJwtToken(user.getId()),
                String.valueOf(user.getRole())
        };

    }


    private String generateJwtToken(Long userId) {
        long nowMillis = System.currentTimeMillis();
        long expirationMillis = nowMillis + (1000 * 60 * 120); // 2h

        return Jwts.builder()
                .subject(String.valueOf(userId))
                .claim("type", "ACCESS_TOKEN")
                .issuedAt(new Date(nowMillis))
                .expiration(new Date(expirationMillis))
                .signWith(getSignKey(), SignatureAlgorithm.HS512)
                .compact();
    }

    private SecretKey getSignKey() {
        byte[] keyBytes = Decoders.BASE64URL.decode(secret);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    @Transactional
    public boolean verifyEmail(String token) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(getSignKey())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();

            if (!"EMAIL_VERIFICATION".equals(claims.get("type", String.class)))
                return false;

            String email = claims.getSubject();
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));

            if (user.isVerified())
                return true;

            user.setVerified(true);
            userRepository.save(user);

            return true;
        } catch (JwtException | IllegalArgumentException e) {
            log.warn("Invalid email verification token: {}", e.getMessage());
            return false;
        }
    }

}
