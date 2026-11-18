package com.quiz.app.Service;

import com.quiz.app.DTO.GroqQuestionDTO;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.chat.prompt.PromptTemplate;
import org.springframework.ai.converter.BeanOutputConverter;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class GroqChatServiceImpl implements GroqChatService {

    private final ChatModel chatModel;

    public GroqChatServiceImpl(ChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @Override
    public GroqQuestionDTO generateQuestion(String topic) {
        BeanOutputConverter<GroqQuestionDTO> converter = new BeanOutputConverter<>(GroqQuestionDTO.class);

        String templateText = """
                Generate a single multiple-choice question on the topic: {topic}.
                Provide 4 options and mark the correct answer.
                
                {format}
                """;

        PromptTemplate template = new PromptTemplate(templateText);
        Prompt prompt = template.create(Map.of(
                "topic", topic,
                "format", converter.getFormat()
        ));

        String rawResponse = chatModel.call(prompt)
                .getResult()
                .getOutput()
                .getText();

        return converter.convert(rawResponse);
    }
}