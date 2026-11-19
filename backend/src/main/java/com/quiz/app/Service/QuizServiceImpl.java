package com.quiz.app.Service;

import com.quiz.app.DTO.*;
import com.quiz.app.Entity.*;
import com.quiz.app.Exception.ForbiddenException;
import com.quiz.app.Exception.ResourceNotFoundException;
import com.quiz.app.Repository.QuizMarksRepository;
import com.quiz.app.Repository.QuizRepository;
import com.quiz.app.Repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class QuizServiceImpl implements QuizService {

    private final QuizRepository quizRepository;
    private final UserRepository userRepository;
    private final QuizMarksRepository quizMarksRepository;
    private final TaskSchedulingService taskSchedulingService;


    public QuizServiceImpl(
            QuizRepository quizRepository,
            UserRepository userRepository,
            QuizMarksRepository quizMarksRepository,
            TaskSchedulingService taskSchedulingService
    ) {
        this.quizRepository = quizRepository;
        this.userRepository = userRepository;
        this.quizMarksRepository = quizMarksRepository;
        this.taskSchedulingService = taskSchedulingService;
    }

    @Override
    @Transactional
    public String createQuiz(CreateQuizRequestDTO createQuizRequestDTO, Authentication authentication) {

        LocalDateTime scheduledTime = createQuizRequestDTO.getScheduledTime();
        boolean hasSchedule = scheduledTime != null;
        boolean initialIsPublic;
        if (hasSchedule)
            initialIsPublic = false;
        else
            initialIsPublic = createQuizRequestDTO.getIsPublic() != null ? createQuizRequestDTO.getIsPublic() : true;


        if (hasSchedule) {
            if (scheduledTime.isBefore(LocalDateTime.now()))
                throw new ForbiddenException("Scheduled Time Expired Already.");
        }

        Quiz quiz = Quiz.builder()
                .creatorId(Long.valueOf(authentication.getName()))
                .title(createQuizRequestDTO.getTitle())
                .isPublic(initialIsPublic)
                .allowAnswerReview(createQuizRequestDTO.getAllowAnswerReview())
                .numOfAttemptsAllowed(createQuizRequestDTO.getNumOfAttemptsAllowed())
                .createdAt(LocalDateTime.now())
                .timeLimit(createQuizRequestDTO.getTimeLimit())
                .batch(createQuizRequestDTO.getBatch() != null ? createQuizRequestDTO.getBatch().toLowerCase() : null)
                .scheduledTime(createQuizRequestDTO.getScheduledTime() != null ? createQuizRequestDTO.getScheduledTime() : null)
                .questions(new ArrayList<>())
                .build();

        if (createQuizRequestDTO.getQuestions() != null) {
            for (int i = 0; i < createQuizRequestDTO.getQuestions().size(); i++) {
                CreateQuestionRequestDTO qDto = createQuizRequestDTO.getQuestions().get(i);

                Question question = Question.builder()
                        .questionText(qDto.getQuestionText())
                        .orderIndex(i)
                        .imageData(qDto.getImageData())
                        .answerCount(qDto.getAnswerCount())
                        .options(new ArrayList<>())
                        .build();

                List<CreateOptionRequestDTO> validOptions = qDto.getOptions() == null
                        ? List.of()
                        : qDto.getOptions().stream()
                          .filter(o -> o.getOptionText() != null && !o.getOptionText().trim().isEmpty())
                          .toList();

                if (validOptions.size() < 2)
                    throw new IllegalArgumentException("Each question must have minimum 2 non-empty options.");

                boolean hasCorrectAnswer = validOptions.stream()
                        .anyMatch(o -> Boolean.TRUE.equals(o.getIsCorrect()));

                if (!hasCorrectAnswer)
                    throw new IllegalArgumentException("Each question must have at least one valid correct answer.");


                String[] colors = {"#EF4444", "#2563EB", "#F59E0B", "#059669"};
                for (int j = 0; j < validOptions.size(); j++) {
                    CreateOptionRequestDTO oDto = qDto.getOptions().get(j);

                    if (oDto.getOptionText() == null || oDto.getOptionText().trim().isEmpty())
                        throw new IllegalArgumentException("All 4 options must have non-empty text.");


                    QuestionOption option = QuestionOption.builder()
                            .optionText(oDto.getOptionText())
                            .isCorrect(Boolean.TRUE.equals(oDto.getIsCorrect()))
                            .colorCode(colors[j % colors.length])
                            .build();
                    question.addOption(option);
                }

                quiz.addQuestion(question);
            }
        }

        Quiz savedQuiz = quizRepository.save(quiz);

        if (hasSchedule)
            taskSchedulingService.makeQuizPublic(scheduledTime, savedQuiz.getId());

        return "Quiz Saved Successfully.";
    }

    @Override
    public QuizDTO getQuizByIdForTeacher(Long id, Authentication authentication) {
        Quiz quiz = quizRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Quiz Does Not Exist"));

        if (!quiz.getIsPublic())
            if (!quiz.getCreatorId().toString().equals(authentication.getName()))
                throw new ResourceNotFoundException("Quiz Not Found.");

        return mapToDTOForTeacher(quiz);
    }

    @Override
    public QuizDTO getQuizByIdForStudent(Long id, Authentication authentication) {
        Quiz quiz = quizRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Quiz Does Not Exist"));

        if (Boolean.FALSE.equals(quiz.getIsPublic()))
            throw new ResourceNotFoundException("Quiz is not public.");

        checkStudentAccess(quiz.getBatch(), Long.valueOf(authentication.getName()));

        return mapToDTOForStudent(quiz, authentication);

    }

    @Override
    @Transactional
    public String submitQuiz(SubmitQuizDTO submitQuizDTO, Long id, Authentication authentication) {
        Quiz quiz = quizRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Quiz Does Not Exist For Given Quiz Id."));

        if (!quiz.getIsPublic())
            throw new ForbiddenException("Quiz Is Not Public. Try Again Later.");

        checkStudentAccess(quiz.getBatch(), Long.valueOf(authentication.getName()));

        Long attemptsUsed = quizMarksRepository.countByUserIdAndQuizId(Long.valueOf(authentication.getName()), id);

        if (quiz.getNumOfAttemptsAllowed() <= attemptsUsed)
            throw new ForbiddenException("You have used your all attempts.");

        Map<Long, Long[]> userAnswers = submitQuizDTO.getSelectedAnswers();

        if (userAnswers == null)
            throw new IllegalArgumentException("Selected Answers Empty.");

        double score = 0.0;
        List<Question> questions = quiz.getQuestions();
        if (questions == null || questions.isEmpty())
            throw new IllegalStateException("Quiz contains no questions.");


        for (Question question : questions) {
            Long[] selectedOptionIds = userAnswers.get(question.getId());

            if (selectedOptionIds == null || selectedOptionIds.length == 0)
                continue;

            if (selectedOptionIds.length > question.getAnswerCount())
                throw new IllegalStateException("Too many answers selected.");

            Set<Long> correctOptionIds = question.getOptions().stream()
                    .filter(opt -> Boolean.TRUE.equals(opt.getIsCorrect()))
                    .map(QuestionOption::getId)
                    .collect(Collectors.toSet());

            Set<Long> submittedOptionIds = new HashSet<>(Arrays.asList(selectedOptionIds));

            if (correctOptionIds.isEmpty())
                throw new IllegalArgumentException("No Correct Answers found for this question.");

            if (correctOptionIds.size() == 1) {
                if (correctOptionIds.equals(submittedOptionIds))
                    score++;

            } else {
                for (Long selectedId : selectedOptionIds) {
                    if (correctOptionIds.contains(selectedId))
                        score += (1.0 / correctOptionIds.size());

                }
            }


        }

        User user = userRepository.findById(Long.valueOf(authentication.getName()))
                .orElseThrow(() -> new ResourceNotFoundException("User Not Found"));


        int scorePercentage = (int) Math.round(((double) score / questions.size()) * 100);

        QuizMarks quizMarks = QuizMarks.builder()
                .quiz(quiz)
                .user(user)
                .totalQuestions(questions.size())
                .score(scorePercentage)
                .build();

        List<QuizSubmissionAnswer> quizSubmissionAnswers = userAnswers.entrySet().stream()
                .filter(Objects::nonNull)
                .map(entry ->
                        QuizSubmissionAnswer.builder()
                                .quizMarks(quizMarks)
                                .questionId(entry.getKey())
                                .selectedOptionIds(entry.getValue())
                                .build())
                .toList();

        quizMarks.setAnswers(quizSubmissionAnswers);

        quizMarksRepository.save(quizMarks);

        return "Final Score: " + scorePercentage;

    }

    @Override
    public String deleteQuiz(Long id, Authentication authentication) {

        Quiz quiz = quizRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz Not Found."));

        if (!quiz.getCreatorId().toString().equals(authentication.getName()))
            throw new ForbiddenException("Only Owner Can Delete Quizzes.");

        quizRepository.delete(quiz);

        return "Quiz Deleted Successfully.";
    }

    @Override
    public Page<QuizDTO> getAllQuizzesByTeacher(Pageable pageable, Authentication authentication) {
        Page<Quiz> pageableQuizzes = quizRepository.findByCreatorId(authentication.getName(), pageable);

        return pageableQuizzes.map(this::mapToDTOForTeacher);
    }

    @Override
    public ReviewQuizDTO reviewQuizByStudent(Long id, Authentication authentication) {

        if (id == null) throw new IllegalArgumentException("Quiz Id Missing.");

        Quiz quiz = quizRepository.findById(id).orElseThrow(() ->
                new ResourceNotFoundException("Quiz Not Found."));

        if (!quiz.getIsPublic())
            throw new ForbiddenException("Quiz Is Not Public.");

        if (!quiz.getAllowAnswerReview())
            throw new ForbiddenException("Quiz Review Not Available Yet. Try Again Later.");

        checkStudentAccess(quiz.getBatch(), Long.valueOf(authentication.getName()));

        QuizMarks quizMarks = quizMarksRepository.findFirstByQuizIdAndUserIdOrderByScoreDesc(id, Long.valueOf(authentication.getName())).orElseThrow(() ->
                new ResourceNotFoundException("Quiz Not Found."));

        Map<Long, Long[]> answersMap = quizMarks.getAnswers().stream()
                .collect(Collectors.toMap(
                        QuizSubmissionAnswer::getQuestionId,
                        ans -> ans.getSelectedOptionIds() != null ? ans.getSelectedOptionIds() : new Long[0],
                        (existing, replacement) -> existing
                ));

        List<QuestionDTO> questionDTOList = quizMarks.getQuiz().getQuestions().stream()
                .filter(Objects::nonNull)
                .map(question -> QuestionDTO.builder()
                        .id(question.getId())
                        .questionText(question.getQuestionText())
                        .imageData(question.getImageData())
                        .orderIndex(question.getOrderIndex())
                        .options(question.getOptions() != null
                                ? question.getOptions().stream()
                                  .filter(Objects::nonNull)
                                  .map(opt -> QuestionOptionDTO.builder()
                                              .id(opt.getId())
                                              .optionText(opt.getOptionText())
                                              .isCorrect(opt.getIsCorrect())
                                              .build())
                                  .toList()
                                : List.of())
                        .build())
                .toList();

        return ReviewQuizDTO.builder()
                .quizId(quizMarks.getQuiz().getId())
                .title(quizMarks.getQuiz().getTitle())
                .score(quizMarks.getScore())
                .batch(quiz.getBatch())
                .totalQuestions(quizMarks.getTotalQuestions())
                .submittedAt(quizMarks.getSubmittedAt())
                .submittedAnswers(answersMap)
                .questions(questionDTOList)
                .build();


    }

    @Override
    public Page<QuizDTO> reviewQuizListByStudent(Pageable pageable, Authentication authentication) {
        Long userId = Long.valueOf(authentication.getName());
        Page<Quiz> quizzesList = quizMarksRepository.findDistinctQuizIdsOrderByLatestQuiz(userId, pageable);

        return quizzesList.map(quiz -> {
            Integer highestScore = quizMarksRepository.findByQuizIdAndUserIdAndHighestScore(quiz.getId(), userId);
            Long attemptsUsed = quizMarksRepository.countByUserIdAndQuizId(userId, quiz.getId());

            return QuizDTO.builder()
                    .id(quiz.getId())
                    .title(quiz.getTitle())
                    .score(highestScore)
                    .batch(quiz.getBatch())
                    .isPublic(quiz.getIsPublic())
                    .allowAnswerReview(quiz.getAllowAnswerReview())
                    .attemptsRemaining(Math.max(0, quiz.getNumOfAttemptsAllowed() - attemptsUsed))
                    .build();
        });
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentScoreProjectionDTO> getStudentMarks(Long id, Authentication authentication) {
        Quiz quiz = quizRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz Not Found with id: " + id));

        String currentUserId = authentication.getName();
        if (!String.valueOf(quiz.getCreatorId()).equals(currentUserId))
            throw new ForbiddenException("Only the quiz owner can view student marks.");

        return quizMarksRepository.findByQuizIdAndHighestScore(id);

    }

    @Override
    public String updateQuiz(CreateQuizRequestDTO createQuizRequestDTO, Authentication authentication) {

        if (createQuizRequestDTO == null || createQuizRequestDTO.getId() == null)
            throw new IllegalArgumentException("Quiz Data Missing.");

        Quiz quiz = quizRepository.findById(createQuizRequestDTO.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Quiz Not Found."));

        if (!quiz.getCreatorId().toString().equals(authentication.getName()))
            throw new ForbiddenException("Only Owner Can Edit The Quiz.");

        if (quiz.getQuestions() != null)
            quiz.getQuestions().clear();

        quiz.setTitle(createQuizRequestDTO.getTitle());
        quiz.setIsPublic(createQuizRequestDTO.getIsPublic());
        quiz.setAllowAnswerReview(createQuizRequestDTO.getAllowAnswerReview());
        quiz.setCreatedAt(LocalDateTime.now());
        quiz.setTimeLimit(createQuizRequestDTO.getTimeLimit());
        quiz.setBatch(createQuizRequestDTO.getBatch());
        quiz.setNumOfAttemptsAllowed(createQuizRequestDTO.getNumOfAttemptsAllowed());
        quiz.setScheduledTime(createQuizRequestDTO.getScheduledTime());

        if (createQuizRequestDTO.getQuestions() != null) {
            for (int i = 0; i < createQuizRequestDTO.getQuestions().size(); i++) {
                CreateQuestionRequestDTO qDto = createQuizRequestDTO.getQuestions().get(i);

                Question question = Question.builder()
                        .questionText(qDto.getQuestionText())
                        .imageData(qDto.getImageData())
                        .orderIndex(i)
                        .answerCount(qDto.getAnswerCount())
                        .options(new ArrayList<>())
                        .build();

                if (qDto.getOptions() != null) {
                    String[] colors = {"#EF4444", "#2563EB", "#F59E0B", "#059669"};
                    for (int j = 0; j < qDto.getOptions().size(); j++) {
                        CreateOptionRequestDTO oDto = qDto.getOptions().get(j);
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

        return "Quiz Updated Successfully.";
    }

    private QuizDTO mapToDTOForTeacher(Quiz quiz) {
        List<Question> questionList = quiz.getQuestions();

        List<QuestionDTO> questionDTOList = (questionList == null) ? List.of() :
                questionList.stream()
                .filter(Objects::nonNull)
                .map(question -> QuestionDTO.builder()
                                 .id(question.getId())
                                 .questionText(question.getQuestionText())
                                 .imageData(question.getImageData())
                                 .orderIndex(question.getOrderIndex())
                                 .answerCount(question.getAnswerCount())
                                 .options(question.getOptions() == null ? List.of() :
                                         question.getOptions().stream()
                                         .filter(Objects::nonNull)
                                         .map(option -> QuestionOptionDTO.builder()
                                                        .id(option.getId())
                                                        .optionText(option.getOptionText())
                                                        .isCorrect(option.getIsCorrect())
                                                        .build())
                                         .toList()
                                 )
                                 .build())
                .toList();

        return QuizDTO.builder()
                .id(quiz.getId())
                .questions(questionDTOList)
                .title(quiz.getTitle())
                .isPublic(quiz.getIsPublic())
                .creatorId(quiz.getCreatorId())
                .timeLimit(quiz.getTimeLimit())
                .allowAnswerReview(quiz.getAllowAnswerReview())
                .numOfAttemptsAllowed(quiz.getNumOfAttemptsAllowed())
                .scheduledTime(quiz.getScheduledTime())
                .batch(quiz.getBatch())
                .build();
    }

    private QuizDTO mapToDTOForStudent(Quiz quiz, Authentication authentication) {
        List<Question> questionList = quiz.getQuestions();

        List<QuestionDTO> questionDTOList = (questionList == null) ? new ArrayList<>() :
                questionList.stream()
                .filter(Objects::nonNull)
                .map(question -> QuestionDTO.builder()
                                 .id(question.getId())
                                 .questionText(question.getQuestionText())
                                 .imageData(question.getImageData())
                                 .orderIndex(question.getOrderIndex())
                                 .answerCount(question.getAnswerCount())
                                 .options(question.getOptions() == null ? List.of() :
                                         question.getOptions().stream()
                                         .filter(Objects::nonNull)
                                         .map(option -> QuestionOptionDTO.builder()
                                                        .id(option.getId())
                                                        .optionText(option.getOptionText())   // answer removed
                                                        .build())
                                         .toList()
                                 )
                                 .build())
                .collect(Collectors.toCollection(ArrayList::new));

        Long attemptsUsed = quizMarksRepository.countByUserIdAndQuizId(Long.valueOf(authentication.getName()), quiz.getId());

        Collections.shuffle(questionDTOList);

        return QuizDTO.builder()
                .id(quiz.getId())
                .questions(questionDTOList)
                .title(quiz.getTitle())
                .creatorId(quiz.getCreatorId())
                .allowAnswerReview(quiz.getAllowAnswerReview())
                .attemptsRemaining(Math.max(0, quiz.getNumOfAttemptsAllowed() - attemptsUsed))
                .isPublic(quiz.getIsPublic())
                .timeLimit(quiz.getTimeLimit())
                .scheduledTime(quiz.getScheduledTime())
                .batch(quiz.getBatch())
                .build();
    }

    private void checkStudentAccess(String batch, Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User Not Found."));

        String email = user.getEmail();

        if (email == null || email.length() < 3 || batch == null)
            throw new ForbiddenException("Compulsory data missing.");

        if (!email.substring(0, 3).equalsIgnoreCase(batch))
            throw new ForbiddenException("You are not Allowed to Access this quiz.");

    }

}