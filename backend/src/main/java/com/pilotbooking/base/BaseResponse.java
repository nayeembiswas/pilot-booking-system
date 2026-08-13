package com.pilotbooking.base;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Data;
import org.springframework.http.HttpStatus;

import java.util.Date;

/**
 * Standard envelope for every API response in the system. Controllers
 * never return raw entities/DTOs directly — always wrap them via
 * BaseResponse.build(...).data(...).message(...).
 */
@Data
@JsonInclude(JsonInclude.Include.NON_NULL)
@JsonIgnoreProperties(ignoreUnknown = true)
public class BaseResponse {
    private Date timestamp;
    private HttpStatus status;
    private Integer statusCode;
    private String message;
    private Object data;
    private MetaModel meta;

    private BaseResponse(HttpStatus status) {
        this.status = status;
        this.timestamp = new Date();
        this.statusCode = status.value();
    }

    private BaseResponse() {
    }

    public static BaseResponse build(HttpStatus status) {
        return new BaseResponse(status);
    }

    public BaseResponse message(String message) {
        this.message = message;
        return this;
    }

    public BaseResponse meta(MetaModel meta) {
        this.meta = meta;
        return this;
    }

    public BaseResponse data(Object data) {
        this.data = data;
        return this;
    }
}
