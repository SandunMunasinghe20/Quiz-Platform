package com.quiz.app.Exception;


public class ResourceAlreadyExistException extends RuntimeException {

    private String message;

    public ResourceAlreadyExistException() {
    }

    public ResourceAlreadyExistException(String msg) {
        super(msg);
        this.message = msg;
    }


}
