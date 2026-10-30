package com.quiz.app.DTO;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateOptionRequestDTO {
    private String optionText;
    private Boolean isCorrect;
    private String id;


}