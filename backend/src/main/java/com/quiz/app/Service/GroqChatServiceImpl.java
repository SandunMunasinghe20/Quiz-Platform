package com.quiz.app.Service;

import com.quiz.app.DTO.GroqQuestionDTO;
import com.quiz.app.DTO.GroqRequestDTO;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.chat.prompt.PromptTemplate;
import org.springframework.ai.converter.BeanOutputConverter;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class GroqChatServiceImpl implements GroqChatService {

    private final ChatModel chatModel;

    public GroqChatServiceImpl(ChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @Override
    public List<GroqQuestionDTO> generateQuestions(GroqRequestDTO groqRequestDTO) {

        if (groqRequestDTO.getQuestionCount() == null || groqRequestDTO.getOptionCount() == null || groqRequestDTO.getTopic() == null)
            throw new IllegalArgumentException("Compulsory Data missing for Question generation.");

        BeanOutputConverter<List<GroqQuestionDTO>> converter =
                new BeanOutputConverter<>(new ParameterizedTypeReference<List<GroqQuestionDTO>>() {
                });

        String templateText = """
                Generate {questionCount} multiple-choice questions on the topic: {topic}.
                Provide {optionCount} options per question and mark the correct answer.
                
                {format}
                """;

        PromptTemplate template = new PromptTemplate(templateText);
        Prompt prompt = template.create(Map.of(
                "questionCount", groqRequestDTO.getQuestionCount(),
                "optionCount", groqRequestDTO.getOptionCount(),
                "topic", groqRequestDTO.getTopic(),
                "format", converter.getFormat()
        ));

        String rawResponse = chatModel.call(prompt)
                .getResult()
                .getOutput()
                .getText();

        return converter.convert(rawResponse);
    }
}