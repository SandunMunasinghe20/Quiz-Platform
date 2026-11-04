package com.quiz.app.DTO;


import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GroqQuestionDTO {

    private String questionText;


    private List<QuestionOptionDTO> options = new ArrayList<>();

}
