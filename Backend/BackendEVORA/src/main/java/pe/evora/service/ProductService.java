package pe.evora.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.evora.dto.common.PageResponse;
import pe.evora.dto.product.ProductCardResponse;
import pe.evora.dto.product.ProductRequest;
import pe.evora.dto.product.ProductResponse;
import pe.evora.exception.AppException;
import pe.evora.mapper.ProductMapper;
import pe.evora.model.Category;
import pe.evora.model.Drop;
import pe.evora.model.Product;
import pe.evora.model.ProductViewDaily;
import pe.evora.model.enums.GarmentCondition;
import pe.evora.model.enums.GarmentStyle;
import pe.evora.model.enums.ProductStatus;
import pe.evora.repository.CategoryRepository;
import pe.evora.repository.DropRepository;
import pe.evora.repository.ProductRepository;
import pe.evora.repository.ProductViewDailyRepository;
import pe.evora.util.Pages;
import pe.evora.util.Slugs;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class ProductService {

    public static final ZoneId LIMA = ZoneId.of("America/Lima");
    private static final Set<ProductStatus> NOT_SOLD = EnumSet.of(ProductStatus.AVAILABLE, ProductStatus.RESERVED);
    private static final Set<ProductStatus> ALL = EnumSet.allOf(ProductStatus.class);
    private static final BigDecimal MAX_PRICE = new BigDecimal("999999");

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final DropRepository dropRepository;
    private final ProductViewDailyRepository viewRepository;

    // ======================= TIENDA =======================

    /**
     * Catalogo paginado con filtros.
     * @param sort newest | price_asc | price_desc
     * @param includeSold true = tambien muestra las vendidas (con su sello)
     */
    @Transactional(readOnly = true)
    public PageResponse<ProductCardResponse> catalog(String category, GarmentStyle style, String q, String size,
                                                     BigDecimal minPrice, BigDecimal maxPrice,
                                                     String sort, boolean includeSold, int page, int pageSize) {
        Sort order = switch (sort == null ? "" : sort) {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "price");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "price");
            default -> Sort.by(Sort.Direction.DESC, "createdAt"); // lo mas nuevo primero
        };
        var result = productRepository.searchCatalog(
                clean(category), style, clean(q), clean(size),
                minPrice != null ? minPrice : BigDecimal.ZERO,
                maxPrice != null ? maxPrice : MAX_PRICE,
                includeSold ? ALL : NOT_SOLD,
                Instant.now(),
                Pages.of(page, pageSize, order));
        return PageResponse.of(result, ProductMapper::toCard);
    }

    /** "Descubrir": solo disponibles, lo mas nuevo primero (scroll infinito). */
    @Transactional(readOnly = true)
    public PageResponse<ProductCardResponse> discover(String category, int page, int pageSize) {
        var result = productRepository.searchCatalog(
                clean(category), null, "", "", BigDecimal.ZERO, MAX_PRICE,
                EnumSet.of(ProductStatus.AVAILABLE), Instant.now(),
                Pages.of(page, pageSize, Sort.by(Sort.Direction.DESC, "createdAt")));
        return PageResponse.of(result, ProductMapper::toCard);
    }

    @Transactional(readOnly = true)
    public ProductResponse getBySlug(String slug) {
        Product p = findVisible(slug);
        return ProductMapper.toResponse(p, viewsToday(p.getId()));
    }

    /** Otras prendas disponibles de la misma categoria. */
    @Transactional(readOnly = true)
    public List<ProductCardResponse> related(String slug, int limit) {
        Product p = findVisible(slug);
        String categorySlug = p.getCategory() != null ? p.getCategory().getSlug() : "";
        return discover(categorySlug, 1, limit + 1).items().stream()
                .filter(c -> !c.id().equals(p.getId()))
                .limit(limit)
                .toList();
    }

    /** Vendidas en los ultimos 7 dias ("Se fueron volando"). */
    @Transactional(readOnly = true)
    public List<ProductCardResponse> recentlySold(int limit) {
        Instant from = Instant.now().minus(Duration.ofDays(7));
        return productRepository.recentlySold(from, PageRequest.of(0, limit)).stream()
                .map(ProductMapper::toCard)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<String> sizes() {
        return productRepository.availableSizes(Instant.now());
    }

    /** Suma una vista de hoy. Devuelve el total de vistas del dia. */
    @Transactional
    public int registerView(String slug) {
        Product p = findVisible(slug);
        viewRepository.increment(p.getId(), LocalDate.now(LIMA));
        return viewsToday(p.getId());
    }

    // ======================= ADMIN =======================

    @Transactional(readOnly = true)
    public PageResponse<ProductResponse> adminList(ProductStatus status, String q, int page, int pageSize) {
        var result = productRepository.adminSearch(status, clean(q), Pages.newestFirst(page, pageSize));
        return PageResponse.of(result, p -> ProductMapper.toResponse(p, 0));
    }

    @Transactional(readOnly = true)
    public ProductResponse getById(Long id) {
        Product p = findProduct(id);
        return ProductMapper.toResponse(p, viewsToday(id));
    }

    @Transactional
    public ProductResponse create(ProductRequest req) {
        Product p = new Product();
        String slug;
        do {
            slug = Slugs.uniqueSlug(req.name());
        } while (productRepository.existsBySlug(slug));
        p.setSlug(slug);
        apply(p, req);
        productRepository.save(p);
        return ProductMapper.toResponse(p, 0);
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest req) {
        Product p = findProduct(id);
        apply(p, req);
        return ProductMapper.toResponse(p, viewsToday(id));
    }

    /**
     * Cambio manual de estado:
     * SOLD = se vendio en el puesto; AVAILABLE = corregir un error.
     * Una prenda apartada por un cliente no se toca aqui: se cancela su pedido.
     */
    @Transactional
    public ProductResponse setStatus(Long id, ProductStatus status) {
        Product p = findProduct(id);
        if (status == ProductStatus.RESERVED) {
            throw AppException.badRequest("INVALID_STATUS", "Las prendas se apartan solo desde un pedido");
        }
        if (p.getStatus() == ProductStatus.RESERVED) {
            throw AppException.conflict("PRODUCT_RESERVED",
                    "Un cliente la tiene apartada. Cancela o aprueba ese pedido primero.");
        }
        p.setStatus(status);
        p.setSoldAt(status == ProductStatus.SOLD ? Instant.now() : null);
        return ProductMapper.toResponse(p, viewsToday(id));
    }

    @Transactional
    public ProductResponse setInLive(Long id, boolean inLive) {
        Product p = findProduct(id);
        p.setInLive(inLive);
        return ProductMapper.toResponse(p, viewsToday(id));
    }

    // ======================= Ayudantes =======================

    private void apply(Product p, ProductRequest req) {
        p.setName(req.name().trim());
        p.setDescription(blankToNull(req.description()));
        p.setPrice(req.price());
        p.setSize(req.size().trim().toUpperCase());
        p.setGarmentCondition(req.garmentCondition() != null ? req.garmentCondition() : GarmentCondition.NEW_WITH_TAGS);
        p.setStyle(req.style());
        p.setDetails(blankToNull(req.details()));
        p.setDetailsPhotoUrl(blankToNull(req.detailsPhotoUrl()));
        p.setBrand(blankToNull(req.brand()));
        p.setModel(blankToNull(req.model()));
        p.setChestCm(req.chestCm());
        p.setWaistCm(req.waistCm());
        p.setLengthCm(req.lengthCm());
        p.getMediaUrls().clear();
        p.getMediaUrls().addAll(req.mediaUrls());
        p.setVideoUrl(blankToNull(req.videoUrl()));
        p.setCategory(findCategory(req.categoryId()));
        p.setDrop(findDropOrNull(req.dropId()));
        p.setActive(req.active() == null || req.active());
    }

    private int viewsToday(Long productId) {
        return viewRepository.findByProductIdAndViewDate(productId, LocalDate.now(LIMA))
                .map(ProductViewDaily::getViews)
                .orElse(0);
    }

    private Product findVisible(String slug) {
        return productRepository.findVisibleBySlug(slug, Instant.now())
                .orElseThrow(() -> AppException.notFound("PRODUCT_NOT_FOUND", "Esta prenda no existe o ya no está publicada"));
    }

    private Product findProduct(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> AppException.notFound("PRODUCT_NOT_FOUND", "Prenda no encontrada"));
    }

    private Category findCategory(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> AppException.notFound("CATEGORY_NOT_FOUND", "Categoría no encontrada"));
    }

    private Drop findDropOrNull(Long id) {
        if (id == null) return null;
        return dropRepository.findById(id)
                .orElseThrow(() -> AppException.notFound("DROP_NOT_FOUND", "Ingreso no encontrado"));
    }

    private static String clean(String s) {
        return s == null ? "" : s.trim();
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
