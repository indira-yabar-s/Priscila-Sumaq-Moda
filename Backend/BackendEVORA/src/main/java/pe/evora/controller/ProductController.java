package pe.evora.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import pe.evora.model.enums.GarmentStyle;
import pe.evora.dto.common.PageResponse;
import pe.evora.dto.product.ProductCardResponse;
import pe.evora.dto.product.ProductResponse;
import pe.evora.service.ProductService;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/** Catalogo publico. */
@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    /** GET /api/products?category=mujer&style=TRENDING&q=lino&size=M&minPrice=20&maxPrice=80&sort=price_asc&page=1&pageSize=24 */
    @GetMapping
    public PageResponse<ProductCardResponse> catalog(@RequestParam(required = false) String category,
                                                     @RequestParam(required = false) GarmentStyle style,
                                                     @RequestParam(required = false) String q,
                                                     @RequestParam(required = false) String size,
                                                     @RequestParam(required = false) BigDecimal minPrice,
                                                     @RequestParam(required = false) BigDecimal maxPrice,
                                                     @RequestParam(defaultValue = "newest") String sort,
                                                     @RequestParam(defaultValue = "false") boolean includeSold,
                                                     @RequestParam(defaultValue = "1") int page,
                                                     @RequestParam(defaultValue = "24") int pageSize) {
        return productService.catalog(category, style, q, size, minPrice, maxPrice, sort, includeSold, page, pageSize);
    }

    /** Feed vertical tipo TikTok: solo disponibles. */
    @GetMapping("/discover")
    public PageResponse<ProductCardResponse> discover(@RequestParam(required = false) String category,
                                                      @RequestParam(defaultValue = "1") int page,
                                                      @RequestParam(defaultValue = "8") int pageSize) {
        return productService.discover(category, page, pageSize);
    }

    @GetMapping("/sizes")
    public List<String> sizes() {
        return productService.sizes();
    }

    @GetMapping("/recently-sold")
    public List<ProductCardResponse> recentlySold(@RequestParam(defaultValue = "8") int limit) {
        return productService.recentlySold(Math.min(Math.max(limit, 1), 24));
    }

    @GetMapping("/{slug}")
    public ProductResponse get(@PathVariable String slug) {
        return productService.getBySlug(slug);
    }

    @GetMapping("/{slug}/related")
    public List<ProductCardResponse> related(@PathVariable String slug, @RequestParam(defaultValue = "6") int limit) {
        return productService.related(slug, Math.min(Math.max(limit, 1), 12));
    }

    /** El frontend la llama una vez por sesion al abrir la prenda. Devuelve las vistas de hoy. */
    @PostMapping("/{slug}/view")
    public Map<String, Integer> view(@PathVariable String slug) {
        return Map.of("viewsToday", productService.registerView(slug));
    }
}
