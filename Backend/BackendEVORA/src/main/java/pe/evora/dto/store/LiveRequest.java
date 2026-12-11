package pe.evora.dto.store;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record LiveRequest(
        @NotNull Boolean active,
        @Size(max = 1000) String url,
        @Size(max = 100) String title
) {}
