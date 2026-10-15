package com.quiz.app.Config;

import com.quiz.app.DTO.ErrorResponseDTO;
import com.quiz.app.Exception.ResourceAlreadyExistException;
import com.quiz.app.Exception.ResourceNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.client.HttpClientErrorException;


@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ErrorResponseDTO handleHttpMessageNotReadable(HttpMessageNotReadableException ex) {
        return new ErrorResponseDTO(
                "Request body is missing or malformed",
                HttpStatus.BAD_REQUEST.value(),
                "Invalid Request Body"
        );
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ErrorResponseDTO handleIllegalArgumentException(IllegalArgumentException ex) {
        return new ErrorResponseDTO(
                ex.getMessage(),
                HttpStatus.BAD_REQUEST.value(),
                "Missing Compulsory Data"
        );
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ErrorResponseDTO handleIllegalArgumentException(BadCredentialsException ex) {
        return new ErrorResponseDTO(
                ex.getMessage(),
                HttpStatus.BAD_REQUEST.value(),
                "Bad Credentials"
        );
    }


    @ExceptionHandler(IllegalStateException.class)
    public ErrorResponseDTO handleIllegalStateException(IllegalStateException ex) {
        return new ErrorResponseDTO(
                ex.getMessage(),
                HttpStatus.SERVICE_UNAVAILABLE.value(),
                "Service Unavailable"
        );
    }


    @ExceptionHandler(ResourceAlreadyExistException.class)
    public ErrorResponseDTO handleResourceAlreadyExistException(ResourceAlreadyExistException ex) {
        return new ErrorResponseDTO(
                ex.getMessage(),
                HttpStatus.CONFLICT.value(),
                "Resource Already Exist"
        );
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ErrorResponseDTO handleResourceNotFoundException(ResourceNotFoundException ex) {
        return new ErrorResponseDTO(
                ex.getMessage(),
                HttpStatus.NOT_FOUND.value(),
                "Resource Not Found."
        );
    }


    @ExceptionHandler(HttpClientErrorException.Unauthorized.class)
    public ErrorResponseDTO handleUnauthorizedException(HttpClientErrorException.Unauthorized ex) {
        return new ErrorResponseDTO(
                ex.getMessage(),
                HttpStatus.UNAUTHORIZED.value(),
                "Unauthorized."
        );
    }

}
