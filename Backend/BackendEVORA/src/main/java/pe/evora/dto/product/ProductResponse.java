package pe.evora.dto.product;

import pe.evora.model.enums.GarmentCondition;
import pe.evora.model.enums.GarmentStyle;
import pe.evora.model.enums.ProductStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/** Ficha completa de una prenda. */
public record ProductResponse(
        Long id,
        String slug,
        String name,
        String description,
        BigDecimal price,
        String size,
        GarmentCondition garmentCondition,
        String brand,
        String model,
        Integer chestCm,
        Integer waistCm,
        Integer lengthCm,
        List<String> mediaUrls,
        String videoUrl,
        ProductStatus status,
        Long categoryId,
        String categoryName,
        String categorySlug,
        String parentCategoryName,
        String parentCategorySlug,
        Long dropId,
        String dropTitle,
        boolean inLive,
        boolean active,
        int viewsToday,
        int reservedCount,
        Instant createdAt,
        Instant soldAt,
        GarmentStyle style,
        String details,
        String detailsPhotoUrl
) {}
