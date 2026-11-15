package com.quiz.app.DTO;

import lombok.*;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateQuestionRequestDTO {
    private String questionText;
    private byte[] imageData;
    private Integer timeLimit;
    private Double points;
    private Integer id;
    private Integer answerCount;
    private List<CreateOptionRequestDTO> options;
}