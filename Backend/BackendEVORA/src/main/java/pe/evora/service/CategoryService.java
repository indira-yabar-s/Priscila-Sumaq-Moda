package pe.evora.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.evora.dto.category.CategoryRequest;
import pe.evora.dto.category.CategoryResponse;
import pe.evora.exception.AppException;
import pe.evora.mapper.CategoryMapper;
import pe.evora.model.Category;
import pe.evora.model.enums.ProductStatus;
import pe.evora.repository.CategoryRepository;
import pe.evora.repository.ProductRepository;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    /** Categorias visibles en la tienda (lista plana; el frontend arma el arbol con parentId). */
    @Transactional(readOnly = true)
    public List<CategoryResponse> listActive() {
        return withCounts(categoryRepository.findAllByActiveTrueOrderBySortOrderAscNameAsc());
    }

    // ======================= ADMIN =======================

    @Transactional(readOnly = true)
    public List<CategoryResponse> listAll() {
        return withCounts(categoryRepository.findAllByOrderBySortOrderAscNameAsc());
    }

    @Transactional
    public CategoryResponse create(CategoryRequest req) {
        if (categoryRepository.existsBySlug(req.slug())) {
            throw AppException.conflict("SLUG_TAKEN", "Ya existe una categoría con ese slug");
        }
        Category c = new Category();
        apply(c, req);
        categoryRepository.save(c);
        return CategoryMapper.toResponse(c, 0);
    }

    @Transactional
    public CategoryResponse update(Long id, CategoryRequest req) {
        Category c = categoryRepository.findById(id)
                .orElseThrow(() -> AppException.notFound("CATEGORY_NOT_FOUND", "Categoría no encontrada"));
        if (!c.getSlug().equals(req.slug()) && categoryRepository.existsBySlug(req.slug())) {
            throw AppException.conflict("SLUG_TAKEN", "Ya existe una categoría con ese slug");
        }
        if (Objects.equals(req.parentId(), id)) {
            throw AppException.badRequest("INVALID_PARENT", "Una categoría no puede ser su propia categoría padre");
        }
        apply(c, req);
        return CategoryMapper.toResponse(c, 0);
    }

    private void apply(Category c, CategoryRequest req) {
        c.setName(req.name().trim());
        c.setSlug(req.slug());
        c.setDescription(req.description());
        c.setImageUrl(req.imageUrl());
        c.setSortOrder(req.sortOrder());
        c.setActive(req.active() == null || req.active());
        if (req.parentId() == null) {
            c.setParent(null);
        } else {
            Category parent = categoryRepository.findById(req.parentId())
                    .orElseThrow(() -> AppException.notFound("CATEGORY_NOT_FOUND", "Categoría padre no encontrada"));
            if (parent.getParent() != null) {
                throw AppException.badRequest("INVALID_PARENT", "Solo se permiten dos niveles (ej. Mujer > Vestidos)");
            }
            c.setParent(parent);
        }
    }

    /** Cuenta prendas no vendidas; las principales suman las de sus subcategorias. */
    private List<CategoryResponse> withCounts(List<Category> categories) {
        Map<Long, Long> counts = new HashMap<>();
        for (Category c : categories) {
            long own = productRepository.countByCategoryIdAndActiveTrueAndStatusNot(c.getId(), ProductStatus.SOLD);
            counts.merge(c.getId(), own, Long::sum);
            if (c.getParent() != null) {
                counts.merge(c.getParent().getId(), own, Long::sum);
            }
        }
        return categories.stream()
                .map(c -> CategoryMapper.toResponse(c, counts.getOrDefault(c.getId(), 0L)))
                .toList();
    }
}
