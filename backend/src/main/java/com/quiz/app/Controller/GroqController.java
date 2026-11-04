package com.quiz.app.Controller;


import com.quiz.app.DTO.GroqQuestionDTO;
import com.quiz.app.Service.GroqChatService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/groq")
public class GroqController {

    private final GroqChatService groqChatService;

    public GroqController(GroqChatService groqChatService) {
        this.groqChatService = groqChatService;
    }

    @PreAuthorize("hasAuthority('teacher')")
    @GetMapping("/ai/{topic}")
    public ResponseEntity<GroqQuestionDTO> createQuestionWithAi(@PathVariable String topic, Authentication authentication) {
        return ResponseEntity.ok(groqChatService.generateQuestion(topic));
    }
}
