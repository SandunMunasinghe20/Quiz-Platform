package com.quiz.app.DTO;

import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class QuizDTO {

    private Long id;

    private Long creatorId;

    private String title;
    private Long timeLimit;
    private String batch;
    private Boolean allowAnswerReview;
    private Boolean isPublic;
    private Integer score;
    private Integer numOfAttemptsAllowed;
    private Integer attemptsRemaining;
    private LocalDateTime scheduledTime;


    private List<QuestionDTO> questions = new ArrayList<>();

}
