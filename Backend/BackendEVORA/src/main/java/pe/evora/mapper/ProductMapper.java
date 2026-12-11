package pe.evora.mapper;

import pe.evora.dto.product.ProductCardResponse;
import pe.evora.dto.product.ProductResponse;
import pe.evora.model.Category;
import pe.evora.model.Product;

import java.util.List;

public final class ProductMapper {

    private ProductMapper() {}

    public static ProductCardResponse toCard(Product p) {
        Category c = p.getCategory();
        return new ProductCardResponse(
                p.getId(), p.getSlug(), p.getName(), p.getPrice(), p.getSize(),
                p.getGarmentCondition(), p.getBrand(),
                List.copyOf(p.getMediaUrls()), p.getVideoUrl(), p.getStatus(),
                c != null ? c.getName() : null,
                c != null ? c.getSlug() : null,
                p.getCreatedAt()
        );
    }

    public static ProductResponse toResponse(Product p, int viewsToday) {
        Category c = p.getCategory();
        Category parent = c != null ? c.getParent() : null;
        return new ProductResponse(
                p.getId(), p.getSlug(), p.getName(), p.getDescription(), p.getPrice(), p.getSize(),
                p.getGarmentCondition(), p.getBrand(), p.getModel(),
                p.getChestCm(), p.getWaistCm(), p.getLengthCm(),
                List.copyOf(p.getMediaUrls()), p.getVideoUrl(), p.getStatus(),
                c != null ? c.getId() : null,
                c != null ? c.getName() : null,
                c != null ? c.getSlug() : null,
                parent != null ? parent.getName() : null,
                parent != null ? parent.getSlug() : null,
                p.getDrop() != null ? p.getDrop().getId() : null,
                p.getDrop() != null ? p.getDrop().getTitle() : null,
                p.isInLive(), p.isActive(), viewsToday, p.getReservedCount(),
                p.getCreatedAt(), p.getSoldAt(),
                p.getStyle(), p.getDetails(), p.getDetailsPhotoUrl()
        );
    }

    /** Primera foto, o null. */
    public static String cover(Product p) {
        return p.getMediaUrls().isEmpty() ? null : p.getMediaUrls().get(0);
    }
}
