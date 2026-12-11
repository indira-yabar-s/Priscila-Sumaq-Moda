package pe.evora.dto.category;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CategoryRequest(
        @NotBlank(message = "El nombre es obligatorio") @Size(max = 60) String name,

        @NotBlank(message = "El slug es obligatorio")
        @Pattern(regexp = "^[a-z0-9]+(-[a-z0-9]+)*$", message = "Solo minúsculas, números y guiones (ej. vestidos)")
        String slug,

        @Size(max = 500) String description,
        @Size(max = 1000) String imageUrl,
        Long parentId, // null = categoria principal
        @Min(0) int sortOrder,
        Boolean active
) {}
