package pe.evora.mapper;

import pe.evora.dto.category.CategoryResponse;
import pe.evora.model.Category;

public final class CategoryMapper {

    private CategoryMapper() {}

    public static CategoryResponse toResponse(Category c, long productCount) {
        Category parent = c.getParent();
        return new CategoryResponse(
                c.getId(), c.getName(), c.getSlug(), c.getDescription(), c.getImageUrl(),
                parent != null ? parent.getId() : null,
                parent != null ? parent.getSlug() : null,
                c.getSortOrder(), c.isActive(), productCount
        );
    }
}
