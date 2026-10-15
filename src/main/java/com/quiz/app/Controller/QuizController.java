package com.quiz.app.Controller;

import com.quiz.app.DTO.CreateQuizRequest;
import com.quiz.app.DTO.QuizDTO;
import com.quiz.app.Service.QuizService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class QuizController {

    private final QuizService quizService;

    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    @GetMapping("/{id}")
    public ResponseEntity<QuizDTO> getQuizById(@PathVariable Long id) {
        return ResponseEntity.ok(quizService.getQuizById(id));
    }
    
    @PostMapping("/quiz")
    public ResponseEntity<String> createQuiz(@RequestBody CreateQuizRequest createQuizRequest, Authentication authentication) {
        return ResponseEntity.ok(quizService.createQuiz(createQuizRequest, authentication));
    }


}
