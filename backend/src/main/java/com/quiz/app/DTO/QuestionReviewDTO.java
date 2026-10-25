package com.quiz.app.DTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class QuestionReviewDTO {
    private Long questionId;
    private Long selectedOptionId;
    private Long correctOptionId;
    private Boolean isCorrect;
}