package com.quiz.app.Service;

import com.quiz.app.DTO.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;

import java.util.List;

public interface QuizService {

    String createQuiz(CreateQuizRequestDTO createQuizRequestDTO, Authentication authentication);

    QuizDTO getQuizByIdForTeacher(Long id, Authentication authentication);

    QuizDTO getQuizByIdForStudent(Long id, Authentication authentication);

    String submitQuiz(SubmitQuizDTO submitQuizDTO, Long id, Authentication authentication);

    String deleteQuiz(Long id, Authentication authentication);

    Page<QuizDTO> getAllQuizzesByTeacher(Pageable pageable, Authentication authentication);

    ReviewQuizDTO reviewQuizByStudent(Long id, Authentication authentication);

    Page<QuizDTO> reviewQuizListByStudent(Pageable pageable, Authentication authentication);

    List<StudentScoreProjectionDTO> getStudentMarks(Long id, Authentication authentication);

    String updateQuiz(CreateQuizRequestDTO createQuizRequestDTO, Authentication authentication);
}
