package com.quiz.app.DTO;


import com.fasterxml.jackson.annotation.JsonIgnore;
import com.quiz.app.Entity.QuestionOption;
import com.quiz.app.Entity.Quiz;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuestionDTO {

    private Long id;
    private String questionText;
    private String mediaUrl;
    private Integer timeLimitSec = 20;

    private Double pointsMultiplier = 1.0;

    private Integer orderIndex;

    private Quiz quiz;

    private List<QuestionOption> options = new ArrayList<>();

}