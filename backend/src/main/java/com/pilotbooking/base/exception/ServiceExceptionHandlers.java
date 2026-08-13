package com.pilotbooking.base.exception;

import com.pilotbooking.base.BaseResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Single, central place that turns every exception in the system into a
 * BaseResponse. Controllers and services never build error responses
 * themselves — they just throw, and this class formats the reply.
 */
@Slf4j
@RestControllerAdvice
public class ServiceExceptionHandlers {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<BaseResponse> handleValidationError(
            final MethodArgumentNotValidException ex) {

        List<ValidationErrorDetail> errors = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(fieldError -> ValidationErrorDetail.builder()
                        .field(fieldError.getField())
                        .rejectedValue(fieldError.getRejectedValue())
                        .message(fieldError.getDefaultMessage())
                        .build())
                .collect(Collectors.toList());

        log.warn("Validation failed: {}", ex.getMessage());

        HttpStatus status = HttpStatus.BAD_REQUEST;

        BaseResponse response = BaseResponse.build(status)
                .message("Validation failed for one or more fields.")
                .data(errors);

        return ResponseEntity
                .status(status)
                .body(response);
    }

    @ExceptionHandler(ServiceExceptionHolder.ServiceException.class)
    public ResponseEntity<BaseResponse> handleServiceException(
            final ServiceExceptionHolder.ServiceException ex) {

        log.warn("Service exception: {}", ex.getMessage());

        HttpStatus status = HttpStatus.valueOf(ex.getCode());

        BaseResponse response = BaseResponse.build(status)
                .message(ex.getMessage());

        return ResponseEntity
                .status(status)
                .body(response);
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<BaseResponse> handleBadCredentials(
            final BadCredentialsException ex) {

        HttpStatus status = HttpStatus.UNAUTHORIZED;

        BaseResponse response = BaseResponse.build(status)
                .message("Invalid email or password");

        return ResponseEntity
                .status(status)
                .body(response);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<BaseResponse> handleUnexpectedError(
            final Exception ex) {

        log.error("Unexpected exception occurred", ex);

        HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;

        BaseResponse response = BaseResponse.build(status)
                .message("Internal server error.");

        return ResponseEntity
                .status(status)
                .body(response);
    }
}
