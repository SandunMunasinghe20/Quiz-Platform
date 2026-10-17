package com.quiz.app.DTO;

import jakarta.persistence.Id;
import lombok.*;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateQuizRequest {
    private Long id;
    private Long creatorId;
    private String title;
    private String description;
    private Boolean isPublic;
    private List<CreateQuestionRequest> questions;
}