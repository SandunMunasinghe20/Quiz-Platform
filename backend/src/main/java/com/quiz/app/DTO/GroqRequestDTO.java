package com.quiz.app.DTO;


import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GroqRequestDTO {
    private String topic;
    private Integer questionCount;
    private Integer optionCount;
}
