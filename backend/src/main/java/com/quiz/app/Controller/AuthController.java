package com.quiz.app.Controller;


import com.quiz.app.DTO.AuthDTO;
import com.quiz.app.DTO.PasswordResetDTO;
import com.quiz.app.Service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<String[]> login(@RequestBody AuthDTO authDTO) {
        return ResponseEntity.ok(authService.login(authDTO));
    }

    @GetMapping("/verify-email")
    public ResponseEntity<String> verifyEmail(@RequestParam("token") String token) {
        boolean verified = authService.verifyEmail(token);
        System.out.println("Verified is: " + verified);
        if (verified) {
            return ResponseEntity.ok("Email verified successfully! You can now log in.");
        } else {
            return ResponseEntity.badRequest().body("Invalid or expired verification link.");
        }
    }

    @PatchMapping("/reset-password")
    public ResponseEntity<String> resetPassword(@RequestBody PasswordResetDTO passwordResetDTO) {
        return ResponseEntity.ok(authService.resetPassword(passwordResetDTO));
    }

    @GetMapping("forgot-password/{email}")
    public ResponseEntity<String> sendPasswordResetEmail(@PathVariable String email) {
        return ResponseEntity.ok(authService.sendPasswordResetEmail(email));
    }

}
