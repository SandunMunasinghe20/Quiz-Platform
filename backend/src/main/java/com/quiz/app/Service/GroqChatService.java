package com.quiz.app.Service;

import com.quiz.app.DTO.GroqQuestionDTO;

public interface GroqChatService {
    GroqQuestionDTO generateQuestion(String topic);

}
