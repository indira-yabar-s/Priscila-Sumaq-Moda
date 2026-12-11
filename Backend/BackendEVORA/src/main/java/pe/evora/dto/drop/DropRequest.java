package pe.evora.dto.drop;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public record DropRequest(
        @NotBlank(message = "El título es obligatorio") @Size(max = 80) String title,
        @Size(max = 500) String description,
        @NotNull(message = "Indica la fecha de publicación") Instant releaseAt
) {}
