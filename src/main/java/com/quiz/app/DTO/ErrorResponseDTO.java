package com.quiz.app.DTO;


import lombok.Getter;

import java.time.LocalDateTime;

@Getter
public class ErrorResponseDTO {

    private String message;
    private LocalDateTime time;
    private Integer statusCode;
    private String topic;

    public ErrorResponseDTO(String message, Integer statusCode, String topic) {
        this.message = message;
        this.statusCode = statusCode;
        this.topic = topic;
        this.time = LocalDateTime.now();
    }
}