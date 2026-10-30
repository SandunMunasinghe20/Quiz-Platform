package com.quiz.app.Controller;

import com.quiz.app.DTO.CreateQuizRequestDTO;
import com.quiz.app.DTO.QuizDTO;
import com.quiz.app.DTO.ReviewQuizDTO;
import com.quiz.app.DTO.SubmitQuizDTO;
import com.quiz.app.Service.QuizService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quiz")
public class QuizController {

    private final QuizService quizService;

    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    //@PreAuthorize("hasAuthority('teacher')")
    @GetMapping("/teacher/{id}")
    public ResponseEntity<QuizDTO> getQuizByIdForTeacher(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(quizService.getQuizByIdForTeacher(id, authentication));
    }

    @GetMapping("/student/{id}")
    public ResponseEntity<QuizDTO> getQuizByIdForStudent(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(quizService.getQuizByIdForStudent(id, authentication));
    }

    @GetMapping("/all")
    public ResponseEntity<List<Long>> getAllQuizzesByTeacher(Authentication authentication) {
        return ResponseEntity.ok(quizService.getAllQuizzes(authentication));
    }

    @GetMapping("/review/all")
    public ResponseEntity<List<Long>> getQuizListDoneByStudent(Authentication authentication) {
        return ResponseEntity.ok(quizService.reviewQuizList(authentication));
    }

    @GetMapping("/review/{id}")
    public ResponseEntity<ReviewQuizDTO> reviewQuizByStudent(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(quizService.reviewQuizByStudent(id, authentication));
    }

    // @PreAuthorize("hasAuthority('teacher')")
    @PostMapping(value = "")
    public ResponseEntity<String> createQuiz(@RequestBody CreateQuizRequestDTO createQuizRequestDTO, Authentication authentication) {
        return ResponseEntity.ok(quizService.createQuiz(createQuizRequestDTO, authentication));
    }

    @PostMapping("/submit/{id}")
    public ResponseEntity<String> submitQuiz(@RequestBody SubmitQuizDTO submitQuizDTO, @PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(quizService.submitQuiz(submitQuizDTO, id, authentication));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteQuiz(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(quizService.deleteQuiz(id, authentication));
    }

}
