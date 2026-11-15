package com.quiz.app.DTO;


import com.quiz.app.Entity.Quiz;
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
    private byte[] imageData;
    private Integer orderIndex;

    private Quiz quiz;
    private Integer answerCount;

    private List<QuestionOptionDTO> options = new ArrayList<>();

}