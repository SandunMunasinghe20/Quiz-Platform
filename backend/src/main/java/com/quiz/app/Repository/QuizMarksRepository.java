package com.quiz.app.Repository;


import com.quiz.app.Entity.QuizMarks;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface QuizMarksRepository extends JpaRepository<QuizMarks, Long> {

    Optional<QuizMarks> findByQuizIdAndUserId(Long quizId, Long userId);

    List<QuizMarks> findByUserId(Long userId);
}