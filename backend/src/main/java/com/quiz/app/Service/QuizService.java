package com.quiz.app.Service;

import com.quiz.app.DTO.CreateQuizRequest;
import com.quiz.app.DTO.QuizDTO;
import org.springframework.security.core.Authentication;

public interface QuizService {

    String createQuiz(CreateQuizRequest createQuizRequest, Authentication authentication);

    QuizDTO getQuizById(Long id);
}
