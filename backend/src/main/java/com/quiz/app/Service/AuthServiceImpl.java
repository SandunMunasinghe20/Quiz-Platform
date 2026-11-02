package com.quiz.app.Service;

import com.quiz.app.DTO.AuthDTO;
import com.quiz.app.DTO.PasswordResetDTO;
import com.quiz.app.Entity.User;
import com.quiz.app.Exception.ResourceNotFoundException;
import com.quiz.app.Repository.UserRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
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
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;

    @Value("${jwt.secret}")
    public String secret;

    @Value("${app.frontend.url:http://localhost:3000}")
    private String frontendUrl;

    public AuthServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder, JavaMailSender mailSender) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.mailSender = mailSender;
    }


    @Override
    public String[] login(AuthDTO authDTO) {

        if (authDTO == null || authDTO.getEmail() == null || authDTO.getPassword() == null)
            throw new IllegalArgumentException("Required Data Missing");

        User user = userRepository.findByEmail(authDTO.getEmail()).orElseThrow(
                () -> new ResourceNotFoundException("User Not Found With This Email.")
        );

        if (!user.isVerified())
            throw new BadCredentialsException("Verify Your Email First");

        if (!passwordEncoder.matches(authDTO.getPassword(), user.getPassword()))
            throw new BadCredentialsException("Invalid password");

        return new String[]{
                generateJwtToken(user.getId(), user.getRole()),
                String.valueOf(user.getRole())
        };

    }


    private String generateJwtToken(Long userId, String role) {
        long nowMillis = System.currentTimeMillis();
        long expirationMillis = nowMillis + (1000 * 60 * 120); // 2h

        return Jwts.builder()
                .subject(String.valueOf(userId))
                .claim("role", role)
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

    @Override
    public String resetPassword(PasswordResetDTO passwordResetDTO) {

        String password = passwordResetDTO.getPassword();
        String confirmPassword = passwordResetDTO.getConfirmPassword();
        String token = passwordResetDTO.getToken();

        if (passwordResetDTO == null || password == null || confirmPassword == null || token == null)
            throw new BadCredentialsException("Required Data Missing.");

        if (!password.equals(confirmPassword))
            throw new BadCredentialsException("Passwords Do Not Matching.");

        try {
            Claims claims = Jwts.parser()
                    .verifyWith(getSignKey())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();

            if (!"PASSWORD_RESET".equals(claims.get("type", String.class)))
                return "Password Reset Failed.";

            String email = claims.getSubject();

            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new ResourceNotFoundException("user Not Found With The Given Email."));

            user.setPassword(passwordEncoder.encode(password));
            userRepository.save(user);

            return "Password Reset Successful.";

        } catch (JwtException | IllegalArgumentException e) {
            log.warn("Invalid password token: {}", e.getMessage());
            return "Password Reset Failed.";
        }

    }

    private String generatePasswordResetToken(String email) {
        long nowMillis = System.currentTimeMillis();
        long expirationMillis = nowMillis + (15 * 60 * 1000);

        return Jwts.builder()
                .subject(email)
                .claim("type", "PASSWORD_RESET")
                .issuedAt(new Date(nowMillis))
                .expiration(new Date(expirationMillis))
                .signWith(getSignKey(), SignatureAlgorithm.HS512)
                .compact();
    }


    @Async
    @Override
    public String sendPasswordResetEmail(String email) {

        boolean exists = userRepository.existsByEmail(email);
        if (!exists) {
            log.warn("Password reset requested for non-existing email: {}", email);
            return "User Account Does Not Exist For Given Password";
        }

        try {
            String token = generatePasswordResetToken(email);
            String passwordResetLink = frontendUrl + "/auth/reset-password?token=" + token;

            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, "utf-8");

            String htmlContent = "<div style='font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;'>"
                    + "<h2 style='color: #4338ca;'>Reset Your Password</h2>"
                    + "<p>We received a request to reset your password. Click the button below to choose a new one:</p>"
                    + "<div style='margin: 25px 0;'>"
                    + "<a href='" + passwordResetLink + "' style='background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;'>Reset Password</a>"
                    + "</div>"
                    + "<p style='color: #64748b; font-size: 13px;'>Or copy and paste this URL into your browser:<br>"
                    + "<a href='" + passwordResetLink + "' style='color: #4f46e5; word-break: break-all;'>" + passwordResetLink + "</a></p>"
                    + "<p style='color: #94a3b8; font-size: 12px;'>This link will expire in 15 minutes. If you did not request this change, you can safely ignore this email.</p>"
                    + "</div>";

            helper.setTo(email);
            helper.setSubject("Reset Your Password");
            helper.setText(htmlContent, true);

            mailSender.send(mimeMessage);
            return "Password Reset Email Sent Successfully.";
        } catch (MessagingException e) {
            log.error("Failed to send password reset email to {}: {}", email, e.getMessage());
            throw new IllegalStateException("Failed to send password reset email");
        }
    }

}
