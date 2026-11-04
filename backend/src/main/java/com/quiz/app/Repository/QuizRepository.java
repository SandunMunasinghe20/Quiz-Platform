package com.quiz.app.Repository;

import com.quiz.app.Entity.Quiz;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface QuizRepository extends JpaRepository<Quiz, Long> {


    @Query("SELECT q.id from Quiz q where q.creatorId = :id")
    Page<Long> findByCreatorId(@Param("id") String id, Pageable pageable);

}
