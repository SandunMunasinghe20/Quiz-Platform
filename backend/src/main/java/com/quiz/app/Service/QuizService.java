package com.quiz.app.Service;

import com.quiz.app.DTO.CreateQuizRequestDTO;
import com.quiz.app.DTO.QuizDTO;
import com.quiz.app.DTO.ReviewQuizDTO;
import com.quiz.app.DTO.SubmitQuizDTO;
import org.springframework.security.core.Authentication;

import java.util.List;

public interface QuizService {

    String createQuiz(CreateQuizRequestDTO createQuizRequestDTO, Authentication authentication);

    QuizDTO getQuizByIdForTeacher(Long id, Authentication authentication);

    QuizDTO getQuizByIdForStudent(Long id, Authentication authentication);

    String submitQuiz(SubmitQuizDTO submitQuizDTO, Long id, Authentication authentication);

    String deleteQuiz(Long id, Authentication authentication);

    List<Long> getAllQuizzes(Authentication authentication);

    ReviewQuizDTO reviewQuizByStudent(Long id, Authentication authentication);

    List<Long> reviewQuizList(Authentication authentication);

    List<StudentScoreProjectionDTO> getStudentMarks(Long id, Authentication authentication);


}
