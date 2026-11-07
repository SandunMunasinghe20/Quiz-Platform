package com.quiz.app.DTO;

import lombok.*;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateQuizRequestDTO {
    private Long id;
    private Long creatorId;
    private String title;
    private Boolean isPublic;
    private Boolean allowAnswerReview;
    private Long timeLimit;
    private String batch;
    private Integer numOfAttemptsAllowed;
    
    private List<CreateQuestionRequestDTO> questions;
}