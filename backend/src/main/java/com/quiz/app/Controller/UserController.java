package com.quiz.app.Controller;


import com.quiz.app.DTO.AuthDTO;
import com.quiz.app.Service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/createUser")
    public ResponseEntity<String> createUser(@RequestBody AuthDTO authDTO) {
        return ResponseEntity.ok(userService.createUser(authDTO));
    }

    @GetMapping("/verify/{email}")
    public ResponseEntity<String> sendEmailVerificationEmail(@PathVariable String email){
        return ResponseEntity.ok(userService.sendEmailVerificationEmail(email));
    }
}
