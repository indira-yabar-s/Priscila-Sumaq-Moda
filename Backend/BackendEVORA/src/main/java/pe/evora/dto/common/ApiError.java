package pe.evora.dto.common;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.Map;

/**
 * Formato unico de error: { "code": "OUT_OF_STOCK", "message": "..." }
 * "fields" solo aparece en errores de validacion (campo -> mensaje).
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ApiError(String code, String message, Map<String, String> fields) {

    public ApiError(String code, String message) {
        this(code, message, null);
    }
}
