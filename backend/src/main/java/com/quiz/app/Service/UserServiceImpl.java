package com.quiz.app.Service;

import com.quiz.app.DTO.AuthDTO;
import com.quiz.app.Entity.User;
import com.quiz.app.Exception.ForbiddenException;
import com.quiz.app.Exception.ResourceAlreadyExistException;
import com.quiz.app.Repository.UserRepository;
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
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.SecretKey;
import java.util.Date;


@Service
@Slf4j
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder bCryptPasswordEncoder;
    private final JavaMailSender mailSender;

    @Value("${jwt.secret}")
    public String secret;

    @Value("${app.frontend.url:http://localhost:3000}")
    private String frontendUrl;

    public UserServiceImpl(UserRepository userRepository, PasswordEncoder bCryptPasswordEncoder, JavaMailSender javaMailSender) {
        this.userRepository = userRepository;
        this.bCryptPasswordEncoder = bCryptPasswordEncoder;
        this.mailSender = javaMailSender;
    }

    @Override
    @Transactional
    public String createUser(AuthDTO authDTO) {

        if (authDTO == null || authDTO.getEmail() == null || authDTO.getPassword() == null || authDTO.getRole() == null)
            throw new IllegalArgumentException("Required Data Missing");

        if (!authDTO.getEmail().endsWith(".pdn.ac.lk"))
            throw new ForbiddenException("Email Type Not supported. Use Your University Email.");

        if (!authDTO.getRole().equals("student") && !authDTO.getRole().equals("teacher"))
            throw new IllegalArgumentException("Incorrect User Role.");

        boolean isAlreadyExist = userRepository.existsByEmail(authDTO.getEmail());

        if (isAlreadyExist)
            throw new ResourceAlreadyExistException("User Account Already Exist with This Email.");


        User student = User.builder()
                .email(authDTO.getEmail())
                .password(bCryptPasswordEncoder.encode(authDTO.getPassword()))
                .role(authDTO.getRole())
                .isVerified(false)
                .build();

        userRepository.save(student);

        //sendEmailVerificationEmail(authDTO.getEmail());

        return "User Created Successfully. Please check your email to verify your account.";
    }


    @Async
    public String sendEmailVerificationEmail(String email) {

        try {
            String token = generateVerificationToken(email);
            String verificationLink = frontendUrl + "/auth/verify?token=" + token;

            boolean isAlreadyExist = userRepository.existsByEmail(email);
            if (!isAlreadyExist)
                throw new ResourceAlreadyExistException("User Account Not Found with This Email.");

            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, "utf-8");

            String htmlContent = "<div style='font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; rounded: 8px;'>"
                    + "<h2 style='color: #4338ca;'>Verify Your Account</h2>"
                    + "<p>Thank you for signing up! Please verify your email by clicking the button below:</p>"
                    + "<div style='margin: 25px 0;'>"
                    + "<a href='" + verificationLink + "' style='background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;'>Verify Email</a>"
                    + "</div>"
                    + "<p style='color: #64748b; font-size: 13px;'>Or copy and paste this URL into your browser:<br>"
                    + "<a href='" + verificationLink + "'>" + verificationLink + "</a></p>"
                    + "<p style='color: #94a3b8; font-size: 12px;'>This link will expire in 15 minutes.</p>"
                    + "</div>";

            helper.setTo(email);
            helper.setSubject("Verify Your Email Address");
            helper.setText(htmlContent, true);

            mailSender.send(mimeMessage);
            return "Email Verification Email Sent Successfully.";
        } catch (MessagingException e) {
            throw new IllegalStateException("Failed to send verification email");
        }
    }

    private String generateVerificationToken(String email) {
        long nowMillis = System.currentTimeMillis();
        long expirationMillis = nowMillis + (15 * 60 * 1000); // 15 minutes

        return Jwts.builder()
                .subject(email)
                .claim("type", "EMAIL_VERIFICATION")
                .issuedAt(new Date(nowMillis))
                .expiration(new Date(expirationMillis))
                .signWith(getSignKey(), SignatureAlgorithm.HS512)
                .compact();
    }

    private SecretKey getSignKey() {
        byte[] keyBytes = Decoders.BASE64URL.decode(secret);
        return Keys.hmacShaKeyFor(keyBytes);
    }


}
