package com.quiz.app.Entity;


import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Quiz {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long creatorId;

    private String title;

    private Boolean isPublic;
    private Boolean allowAnswerReview;
    private LocalDateTime createdAt;
    private Long timeLimit;
    private String batch;
    private Integer numOfAttemptsAllowed;
    private LocalDateTime scheduledTime;

    @OneToMany(
            mappedBy = "quiz",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @OrderBy("orderIndex ASC")
    private List<Question> questions = new ArrayList<>();

    public void addQuestion(Question question) {
        if (this.questions == null)
            this.questions = new ArrayList<>();

        questions.add(question);
        question.setQuiz(this);
    }

    public void removeQuestion(Question question) {
        questions.remove(question);
        question.setQuiz(null);
    }

}
