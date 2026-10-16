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

@Service
public class QuizServiceImpl implements QuizService {

    private final QuizRepository quizRepository;

    public QuizServiceImpl(QuizRepository quizRepository) {
        this.quizRepository = quizRepository;
    }

    @Override
    @Transactional
    public String createQuiz(CreateQuizRequest dto, Authentication authentication) {

        if (dto == null || dto.getQuestions() == null || dto.getQuestions().isEmpty())
            throw new IllegalArgumentException("Quiz Data Missing.");

        Quiz quiz = Quiz.builder()
                .creatorId(Long.valueOf(authentication.getName()))
                .title(dto.getTitle())
                .description(dto.getDescription())
                .isPublic(dto.getIsPublic() != null ? dto.getIsPublic() : false)
                .build();

        if (dto.getQuestions() != null) {
            for (CreateQuestionRequest qDto : dto.getQuestions()) {
                Question question = Question.builder()
                        .questionText(qDto.getQuestionText())
                        .mediaUrl(qDto.getMediaUrl())
                        .timeLimitSec(qDto.getTimeLimitSec() != null ? qDto.getTimeLimitSec() : 20)
                        .pointsMultiplier(qDto.getPointsMultiplier() != null ? qDto.getPointsMultiplier() : 1.0)
                        .orderIndex(qDto.getOrderIndex())
                        .build();

                if (qDto.getOptions() != null) {
                    for (CreateOptionRequest oDto : qDto.getOptions()) {
                        QuestionOption option = QuestionOption.builder()
                                .optionText(oDto.getOptionText())
                                .isCorrect(oDto.getIsCorrect() != null ? oDto.getIsCorrect() : false)
                                .colorCode(oDto.getColorCode())
                                .build();

                        question.addOption(option);
                    }
                }
                quiz.addQuestion(question);
            }
        }

        quizRepository.save(quiz);

        return "Quiz Created Successfully.";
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