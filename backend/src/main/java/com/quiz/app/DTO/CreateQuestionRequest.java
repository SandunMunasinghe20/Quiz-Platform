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
    private Integer timeLimit;
    private Double points;
    private Integer id;
    private List<CreateOptionRequest> options;
}