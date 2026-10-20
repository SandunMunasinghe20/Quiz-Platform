package com.quiz.app.Repository;


import com.quiz.app.Entity.QuizMarks;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface QuizMarksRepository extends JpaRepository<QuizMarks, Long> {



}
