package com.quiz.app.DTO;

import lombok.Getter;
import lombok.Setter;

import java.util.Map;

@Getter
@Setter
public class SubmitQuizDTO {

    private Map<Long, Long[]> selectedAnswers;

}
