package pe.evora.dto.product;

import pe.evora.model.enums.GarmentCondition;
import pe.evora.model.enums.ProductStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/** Lo minimo para pintar una tarjeta de prenda en listas y en "Descubrir". */
public record ProductCardResponse(
        Long id,
        String slug,
        String name,
        BigDecimal price,
        String size,
        GarmentCondition garmentCondition,
        String brand,
        List<String> mediaUrls, // todas, para poder deslizar fotos en "Descubrir"
        String videoUrl,
        ProductStatus status,
        String categoryName,
        String categorySlug,
        Instant createdAt
) {}
