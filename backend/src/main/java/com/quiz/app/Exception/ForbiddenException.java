package com.quiz.app.Exception;

public class ForbiddenException extends RuntimeException {

    private String message;

    public ForbiddenException(String message){
        super(message);
        this.message = message;
    }


}
