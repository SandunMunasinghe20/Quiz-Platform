package com.quiz.app.Controller;


import com.quiz.app.DTO.AuthDTO;
import com.quiz.app.Service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class StudentController {

    private final UserService studentService;

    public StudentController(UserService studentService) {
        this.studentService = studentService;
    }

    @PostMapping("/createUser")
    public ResponseEntity<String> createUser(@RequestBody AuthDTO authDTO) {
        return ResponseEntity.ok(studentService.createUser(authDTO));
    }
}
