package pe.evora.dto.order;

import java.math.BigDecimal;

public record OrderItemResponse(
        Long productId,
        String productSlug,
        String productName,
        String size,
        String imageUrl,
        BigDecimal price
) {}
