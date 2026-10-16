package com.quiz.app.DTO;

import lombok.*;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateQuestionRequest {
    private String questionText;
    private String mediaUrl;
    private Integer timeLimitSec;
    private Double pointsMultiplier;
    private Integer orderIndex;
    private List<CreateOptionRequest> options;
}