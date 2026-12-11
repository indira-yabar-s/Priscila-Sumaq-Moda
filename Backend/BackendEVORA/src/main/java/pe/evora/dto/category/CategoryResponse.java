package pe.evora.dto.category;

public record CategoryResponse(
        Long id,
        String name,
        String slug,
        String description,
        String imageUrl,
        Long parentId,
        String parentSlug,
        int sortOrder,
        boolean active,
        long productCount // prendas no vendidas (incluye las de sus subcategorias)
) {}
