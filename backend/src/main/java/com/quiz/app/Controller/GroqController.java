package com.quiz.app.Controller;


import com.quiz.app.DTO.GroqQuestionDTO;
import com.quiz.app.DTO.GroqRequestDTO;
import com.quiz.app.Service.GroqChatService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/groq")
public class GroqController {

    private final GroqChatService groqChatService;

    public GroqController(GroqChatService groqChatService) {
        this.groqChatService = groqChatService;
    }

    @PreAuthorize("hasAuthority('teacher')")
    @PostMapping("/ai")
    public ResponseEntity<List<GroqQuestionDTO>> createQuestionWithAi(@RequestBody GroqRequestDTO groqRequestDTO) {
        return ResponseEntity.ok(groqChatService.generateQuestions(groqRequestDTO));
    }
}
