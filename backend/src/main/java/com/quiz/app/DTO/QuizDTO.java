package com.quiz.app.DTO;

import com.quiz.app.Entity.Question;
import lombok.*;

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
    private List<Question> questions = new ArrayList<>();

}
