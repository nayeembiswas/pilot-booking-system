package com.pilotbooking.base;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Optional pagination/list metadata attached to a BaseResponse via .meta(...).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MetaModel {
    private Integer page;
    private Integer size;
    private Long totalElements;
    private Integer totalPages;
}
