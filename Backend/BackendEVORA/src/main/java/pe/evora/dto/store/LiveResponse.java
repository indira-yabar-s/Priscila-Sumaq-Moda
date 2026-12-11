package pe.evora.dto.store;

import pe.evora.dto.product.ProductCardResponse;

import java.time.Instant;
import java.util.List;

public record LiveResponse(
        boolean active,
        String url,
        String title,
        Instant startedAt,
        List<ProductCardResponse> products
) {}
