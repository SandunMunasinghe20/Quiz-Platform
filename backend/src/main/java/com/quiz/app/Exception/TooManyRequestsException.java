package com.quiz.app.Exception;

public class TooManyRequestsException extends RuntimeException {
    private String message;

    TooManyRequestsException() {
    }

    public TooManyRequestsException(String message) {
        super(message);
        this.message = message;
    }
}
