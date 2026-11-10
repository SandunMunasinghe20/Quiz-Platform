package com.quiz.app.Repository;


import com.quiz.app.DTO.StudentScoreProjectionDTO;
import com.quiz.app.Entity.Quiz;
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
            value = "SELECT q.quiz FROM QuizMarks q " +
                    "WHERE q.user.id = :userId " +
                    "GROUP BY q.quiz.id " +
                    "ORDER BY MAX(q.quiz.id) DESC",
            countQuery = "SELECT COUNT(DISTINCT q.quiz.id) FROM QuizMarks q WHERE q.user.id = :userId"
    )
    Page<Quiz> findDistinctQuizIdsOrderByLatestQuiz(
            @Param("userId") Long userId,
            Pageable pageable
    );

    QuizMarks findFirstByQuizIdOrderByScoreDesc(Long id);

    List<QuizMarks> findDistinctFirstByQuizId(Long quizId);

    @Query("""
                SELECT qm.user.id AS userId, u.email AS email, MAX(qm.score) AS maxScore\s
                                           FROM QuizMarks qm\s
                                           JOIN User u ON u.id = qm.user.id\s
                                           WHERE qm.quiz.id = :quizId\s
                                           GROUP BY qm.user.id, u.email
            """)
    List<StudentScoreProjectionDTO> findByQuizIdAndHighestScore(@Param("quizId") Long quizId);

    @Query("""
                SELECT MAX(qm.score)
                FROM QuizMarks qm WHERE qm.quiz.id = :quizId AND qm.user.id = :userId
            """)
    Integer findByQuizIdAndUserIdAndHighestScore(
            @Param("quizId") Long quizId,
            @Param("userId") Long userId
    );
    

    @Query("SELECT count(qm) FROM QuizMarks qm WHERE qm.user.id = :userId AND qm.quiz.id = :quizId")
    Long countByUserIdAndQuizId(@Param("userId") Long userId, @Param("quizId") Long quizId);
}