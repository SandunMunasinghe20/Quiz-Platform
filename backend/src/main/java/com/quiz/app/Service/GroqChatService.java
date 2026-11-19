package com.quiz.app.Service;

import com.quiz.app.DTO.GroqQuestionDTO;
import com.quiz.app.DTO.GroqRequestDTO;

import java.util.List;

public interface GroqChatService {
    List<GroqQuestionDTO> generateQuestions(GroqRequestDTO groqRequestDTO);

}
