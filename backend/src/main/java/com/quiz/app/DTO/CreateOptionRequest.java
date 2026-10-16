package com.quiz.app.DTO;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateOptionRequest {
    private String optionText;
    private Boolean isCorrect;
    private String colorCode;


}