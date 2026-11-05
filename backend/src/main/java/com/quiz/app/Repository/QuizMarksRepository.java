package com.quiz.app.Repository;


import com.quiz.app.DTO.StudentScoreProjectionDTO;
import com.quiz.app.Entity.QuizMarks;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface QuizMarksRepository extends JpaRepository<QuizMarks, Long> {

    Optional<QuizMarks> findFirstByQuizIdAndUserIdOrderByScoreDesc(Long quizId, Long userId);

    @Query(
            value = "SELECT q.quiz.id FROM QuizMarks q " +
                    "WHERE q.user.id = :userId " +
                    "GROUP BY q.quiz.id " +
                    "ORDER BY MAX(q.quiz.id) DESC",
            countQuery = "SELECT COUNT(DISTINCT q.quiz.id) FROM QuizMarks q WHERE q.user.id = :userId"
    )
    Page<Long> findDistinctQuizIdsOrderByLatestQuiz(
            @Param("userId") Long userId,
            Pageable pageable
    );

    QuizMarks findFirstByQuizIdOrderByScoreDesc(Long id);

    List<QuizMarks> findDistinctFirstByQuizId(Long quizId);

    @Query(value = """
            SELECT user_id AS userId, MAX(score) AS maxScore 
            FROM quiz_marks 
            WHERE quiz_id = :id 
            GROUP BY user_id
            """, nativeQuery = true)
    List<StudentScoreProjectionDTO> findByQuizIdAndHighestScore(@Param("id") Long id);
}