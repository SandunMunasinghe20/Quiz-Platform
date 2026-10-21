package com.quiz.app.Service;

import com.quiz.app.DTO.*;
import com.quiz.app.Entity.*;
import com.quiz.app.Exception.ForbiddenException;
import com.quiz.app.Exception.ResourceNotFoundException;
import com.quiz.app.Repository.QuizMarksRepository;
import com.quiz.app.Repository.QuizRepository;
import com.quiz.app.Repository.UserRepository;
import org.springframework.boot.webmvc.autoconfigure.WebMvcProperties;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.HttpClientErrorException;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class QuizServiceImpl implements QuizService {

    private final QuizRepository quizRepository;
    private final UserRepository userRepository;
    private final QuizMarksRepository quizMarksRepository;

    public QuizServiceImpl(QuizRepository quizRepository, UserRepository userRepository, QuizMarksRepository quizMarksRepository) {
        this.quizRepository = quizRepository;
        this.userRepository = userRepository;
        this.quizMarksRepository = quizMarksRepository;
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

    @Override
    public String submitQuiz(SubmitQuizDTO submitQuizDTO,Long id, Authentication authentication) {
        Quiz quiz = quizRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Quiz Does Not Exist For Given Quiz Id."));

        Map<Long, Long> userAnswers = submitQuizDTO.getSelectedAnswers();
        if (userAnswers == null)
            throw new IllegalArgumentException("Selected Answers Empty.");

        int score = 0;
        List<Question> questions = quiz.getQuestions();

        for (Question question : questions) {
            Long selectedOptionId = userAnswers.get(question.getId());

            if (selectedOptionId == null)
                continue;

            List<QuestionOption> questionOptionList = question.getOptions();

            boolean isCorrect = question.getOptions().stream()
                    .filter(opt -> opt.getId().equals(selectedOptionId))
                    .findFirst()
                    .map(opt -> Boolean.TRUE.equals(opt.getIsCorrect()))
                    .orElse(false);

            if (isCorrect) {
                score++;
            }

        }

        User user = userRepository.findById(Long.valueOf(authentication.getName()))
                .orElseThrow(()-> new ResourceNotFoundException("User Not Found"));

        int scorePercentage = (int) Math.round(((double) score / questions.size()) * 100);

        QuizMarks quizMarks = QuizMarks.builder()
                .quiz(quiz)
                .user(user)
                .totalQuestions(questions.size())
                .score(scorePercentage)
                .build();

        quizMarksRepository.save(quizMarks);

        return "Final Score: " + scorePercentage;

    }

    @Override
    public String deleteQuiz(Long id, Authentication authentication) {

        Quiz quiz = quizRepository.findById(id)
                .orElseThrow(()-> new ResourceNotFoundException("Quiz Not Found."));

        if (!quiz.getCreatorId().toString().equals(id.toString()))
            throw new ForbiddenException("Only Owner Can Delete Quizzes.");

        quizRepository.delete(quiz);

        return "Quiz Deleted Successfully.";
    }

    @Override
    public List<QuizDTO> getAllQuizzes(Authentication authentication) {

        List<Quiz> quizList = quizRepository.findByCreatorId(authentication.getName())
                .orElseThrow(()-> new ResourceNotFoundException("No Quizzes Yet."));

        return quizList.stream()
                .filter(Objects::nonNull)
                .map(this::mapToDTO)
                .toList();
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