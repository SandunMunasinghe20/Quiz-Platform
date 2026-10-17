package com.quiz.app.Service;

import com.quiz.app.DTO.CreateOptionRequest;
import com.quiz.app.DTO.CreateQuestionRequest;
import com.quiz.app.DTO.CreateQuizRequest;
import com.quiz.app.DTO.QuizDTO;
import com.quiz.app.Entity.Question;
import com.quiz.app.Entity.QuestionOption;
import com.quiz.app.Entity.Quiz;
import com.quiz.app.Exception.ResourceNotFoundException;
import com.quiz.app.Repository.QuizRepository;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;

@Service
public class QuizServiceImpl implements QuizService {

    private final QuizRepository quizRepository;

    public QuizServiceImpl(QuizRepository quizRepository) {
        this.quizRepository = quizRepository;
    }

    @Override
    @Transactional
    public String createQuiz(CreateQuizRequest request, Authentication authentication) {
        Quiz quiz = Quiz.builder()
                .creatorId(Long.valueOf(authentication.getName()))
                .title(request.getTitle())
                .description(request.getDescription())
                .isPublic(request.getIsPublic() != null ? request.getIsPublic() : true)
                .createdAt(LocalDateTime.now())
                .questions(new ArrayList<>())
                .build();

        if (request.getQuestions() != null) {
            for (int i = 0; i < request.getQuestions().size(); i++) {
                CreateQuestionRequest qDto = request.getQuestions().get(i);

                Question question = Question.builder()
                        .questionText(qDto.getQuestionText())
                        .mediaUrl(qDto.getMediaUrl())
                        .timeLimitSec(qDto.getTimeLimit() != null ? qDto.getTimeLimit() : 20)
                        .pointsMultiplier(qDto.getPoints() != null ? (qDto.getPoints() / 1000.0) : 1.0)
                        .orderIndex(i)
                        .options(new ArrayList<>())
                        .build();

                if (qDto.getOptions() != null) {
                    String[] colors = {"#EF4444", "#2563EB", "#F59E0B", "#059669"};
                    for (int j = 0; j < qDto.getOptions().size(); j++) {
                        CreateOptionRequest oDto = qDto.getOptions().get(j);
                        QuestionOption option = QuestionOption.builder()
                                .optionText(oDto.getOptionText())
                                .isCorrect(Boolean.TRUE.equals(oDto.getIsCorrect()))
                                .colorCode(colors[j % colors.length])
                                .build();
                        question.addOption(option);
                    }
                }
                quiz.addQuestion(question);
            }
        }

        quizRepository.save(quiz);
        return "Quiz Saved Successfully.";
    }

    @Override
    public QuizDTO getQuizById(Long id) {

        Quiz quiz = quizRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Quiz Does Not Exist"));

        return mapToDTO(quiz);
    }


    private QuizDTO mapToDTO(Quiz quiz) {
        return QuizDTO.builder()
                .id(quiz.getId())
                .questions(quiz.getQuestions())
                .title(quiz.getTitle())
                .creatorId(quiz.getCreatorId())
                .build();
    }
}