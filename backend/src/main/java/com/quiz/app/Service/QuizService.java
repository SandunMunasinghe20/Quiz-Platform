package com.quiz.app.Service;

import com.quiz.app.DTO.CreateQuizRequest;
import com.quiz.app.DTO.QuizDTO;
import com.quiz.app.DTO.SubmitQuizDTO;
import org.springframework.security.core.Authentication;

public interface QuizService {

    String createQuiz(CreateQuizRequest createQuizRequest, Authentication authentication);

    QuizDTO getQuizById(Long id);

    String submitQuiz(SubmitQuizDTO submitQuizDTO,Long id, Authentication authentication);
}
