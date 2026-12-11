package pe.evora.controller.admin;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import pe.evora.dto.common.PageResponse;
import pe.evora.dto.product.LiveFlagRequest;
import pe.evora.dto.product.ProductRequest;
import pe.evora.dto.product.ProductResponse;
import pe.evora.dto.product.StatusRequest;
import pe.evora.model.enums.ProductStatus;
import pe.evora.service.ProductService;

/** Solo ADMIN (protegido en SecurityConfig por la ruta /api/admin/**). */
@RestController
@RequestMapping("/api/admin/products")
@RequiredArgsConstructor
public class AdminProductController {

    private final ProductService productService;

    /** GET /api/admin/products?status=AVAILABLE&q=vestido&page=1&size=20 */
    @GetMapping
    public PageResponse<ProductResponse> list(@RequestParam(required = false) ProductStatus status,
                                              @RequestParam(required = false) String q,
                                              @RequestParam(defaultValue = "1") int page,
                                              @RequestParam(defaultValue = "20") int size) {
        return productService.adminList(status, q, page, size);
    }

    @GetMapping("/{id}")
    public ProductResponse get(@PathVariable Long id) {
        return productService.getById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponse create(@Valid @RequestBody ProductRequest req) {
        return productService.create(req);
    }

    @PutMapping("/{id}")
    public ProductResponse update(@PathVariable Long id, @Valid @RequestBody ProductRequest req) {
        return productService.update(id, req);
    }

    /** "Vendida en el puesto" o "volver a disponible". */
    @PatchMapping("/{id}/status")
    public ProductResponse setStatus(@PathVariable Long id, @Valid @RequestBody StatusRequest req) {
        return productService.setStatus(id, req.status());
    }

    /** Marcar/desmarcar como "se muestra en el live". */
    @PatchMapping("/{id}/live")
    public ProductResponse setLive(@PathVariable Long id, @Valid @RequestBody LiveFlagRequest req) {
        return productService.setInLive(id, req.inLive());
    }
}
