package com.quiz.app.Controller;


import com.quiz.app.DTO.AuthDTO;
import com.quiz.app.Service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class AdminController {

    private final AuthService authService;

    public AdminController(AuthService authService){
        this.authService= authService;
    }

    @GetMapping("/all")
    public ResponseEntity<String> getAll(){
        return ResponseEntity.ok("Hi");
    }

    @PostMapping("/createUser")
    public ResponseEntity<String> createUser(@RequestBody AuthDTO authDTO){
        return ResponseEntity.ok(authService.createUser(authDTO));
    }
}
