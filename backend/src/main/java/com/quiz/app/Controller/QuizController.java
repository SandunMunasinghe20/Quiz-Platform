package com.quiz.app.Controller;

import com.quiz.app.DTO.*;
import com.quiz.app.Service.QuizService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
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

    @PreAuthorize("hasAuthority('teacher')")
    @GetMapping("/teacher/{id}")
    public ResponseEntity<QuizDTO> getQuizByIdForTeacher(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(quizService.getQuizByIdForTeacher(id, authentication));
    }

    @PreAuthorize("hasAuthority('student')")
    @GetMapping("/student/{id}")
    public ResponseEntity<QuizDTO> getQuizByIdForStudent(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(quizService.getQuizByIdForStudent(id, authentication));
    }

    @PreAuthorize("hasAuthority('teacher')")
    @GetMapping("/all/{pageNumber}")
    public ResponseEntity<Page<QuizDTO>> getAllQuizzesByTeacher(@PathVariable int pageNumber, Authentication authentication) {
        return ResponseEntity.ok(quizService.getAllQuizzesByTeacher(PageRequest.of(pageNumber, 6, Sort.by(Sort.Direction.DESC, "id")), authentication));
    }

    @PreAuthorize("hasAuthority('student')")
    @GetMapping("/review/all/{pageNumber}")
    public ResponseEntity<Page<QuizDTO>> getQuizListDoneByStudent(@PathVariable int pageNumber, Authentication authentication) {
        return ResponseEntity.ok(quizService.reviewQuizListByStudent(PageRequest.of(pageNumber, 6), authentication));
    }

    @PreAuthorize("hasAuthority('student')")
    @GetMapping("/review/{id}")
    public ResponseEntity<ReviewQuizDTO> reviewQuizByStudent(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(quizService.reviewQuizByStudent(id, authentication));
    }

    @PreAuthorize("hasAuthority('teacher')")
    @PostMapping(value = "")
    public ResponseEntity<String> createQuiz(@RequestBody CreateQuizRequestDTO createQuizRequestDTO, Authentication authentication) {
        return ResponseEntity.ok(quizService.createQuiz(createQuizRequestDTO, authentication));
    }

    @PreAuthorize("hasAuthority('student')")
    @PostMapping("/submit/{id}")
    public ResponseEntity<String> submitQuiz(@RequestBody SubmitQuizDTO submitQuizDTO, @PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(quizService.submitQuiz(submitQuizDTO, id, authentication));
    }

    @PreAuthorize("hasAuthority('teacher')")
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteQuiz(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(quizService.deleteQuiz(id, authentication));
    }

    @PreAuthorize("hasAuthority('teacher')")
    @PutMapping("")
    public ResponseEntity<String> updateQuiz(@RequestBody CreateQuizRequestDTO createQuizRequestDTO, Authentication authentication) {
        return ResponseEntity.ok(quizService.updateQuiz(createQuizRequestDTO, authentication));
    }

    @PreAuthorize("hasAuthority('teacher')")
    @GetMapping("/view-student-marks/{id}")
    public ResponseEntity<List<StudentScoreProjectionDTO>> getStudentMarks(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(quizService.getStudentMarks(id, authentication));
    }


}
