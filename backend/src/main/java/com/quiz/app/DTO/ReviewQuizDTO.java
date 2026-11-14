package com.quiz.app.DTO;


import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Getter
@Setter
@Builder
public class ReviewQuizDTO {

    private Long quizId;
    private Long studentId;
    private String title;
    private Integer score;
    private String batch;
    private Integer totalQuestions;
    private LocalDateTime submittedAt;
    private List<QuestionDTO> questions;
    private Map<Long, Long[]> submittedAnswers;
}
