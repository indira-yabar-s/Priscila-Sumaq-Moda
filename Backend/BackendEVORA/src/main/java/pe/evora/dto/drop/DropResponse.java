package pe.evora.dto.drop;

import java.time.Instant;

public record DropResponse(
        Long id,
        String title,
        String description,
        Instant releaseAt,
        boolean released,
        long totalProducts,
        long soldProducts
) {}
