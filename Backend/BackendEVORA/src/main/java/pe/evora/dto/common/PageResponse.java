package pe.evora.dto.common;

import org.springframework.data.domain.Page;

import java.util.List;
import java.util.function.Function;

/**
 * Respuesta paginada: { items, page, size, totalItems, totalPages }.
 * "page" empieza en 1 (mas natural para el frontend).
 */
public record PageResponse<T>(List<T> items, int page, int size, long totalItems, int totalPages) {

    public static <E, T> PageResponse<T> of(Page<E> page, Function<E, T> mapper) {
        return new PageResponse<>(
                page.getContent().stream().map(mapper).toList(),
                page.getNumber() + 1, // Spring cuenta desde 0
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages()
        );
    }
}
