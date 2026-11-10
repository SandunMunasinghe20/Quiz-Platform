package com.quiz.app.Service;

import com.quiz.app.Entity.Quiz;
import com.quiz.app.Exception.ResourceNotFoundException;
import com.quiz.app.Repository.QuizRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.TaskScheduler;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;

@Service
@Slf4j
public class TaskSchedulingService {

    private final TaskScheduler taskScheduler;
    private final QuizRepository quizRepository;

    public TaskSchedulingService(TaskScheduler taskScheduler, QuizRepository quizRepository) {
        this.taskScheduler = taskScheduler;
        this.quizRepository = quizRepository;
    }

    public void makeQuizPublic(LocalDateTime taskTime, Long quizId) {

        Instant executionTime = taskTime.atZone(ZoneId.systemDefault()).toInstant();

        Runnable task = () -> {
            try {
                executeMakePublic(quizId);
                log.info("Quiz ID {} is now public.", quizId);
            } catch (ResourceNotFoundException e) {
                log.error("Failed to make quiz public: {}", e.getMessage());
            } catch (Exception e) {
                log.error("Unexpected error while updating Quiz ID {}: ", quizId, e);
            }
        };

        taskScheduler.schedule(task, executionTime);
    }

    @Transactional
    public void executeMakePublic(Long quizId) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz Not Found with ID: " + quizId));

        quiz.setIsPublic(true);
        quizRepository.save(quiz);
    }


}
