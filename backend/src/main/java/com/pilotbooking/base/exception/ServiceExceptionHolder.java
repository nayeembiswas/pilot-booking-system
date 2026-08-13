package com.pilotbooking.base.exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

public class ServiceExceptionHolder {

    @Getter
    @RequiredArgsConstructor
    public static class ServiceException extends RuntimeException {
        private final int code;
        private final String message;
    }

    public static class ResourceNotFoundException extends ServiceException {
        public ResourceNotFoundException(String message) {
            super(HttpStatus.NOT_FOUND.value(), message);
        }
    }

    public static class BadRequestException extends ServiceException {
        public BadRequestException() {
            super(HttpStatus.BAD_REQUEST.value(), "Sorry, your request can't be processed.");
        }

        public BadRequestException(String message) {
            super(HttpStatus.BAD_REQUEST.value(), message);
        }
    }
    public static class ForbiddenException extends ServiceException {
        public ForbiddenException(String message) {
            super(HttpStatus.FORBIDDEN.value(), message);
        }
    }
}
