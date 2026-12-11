package pe.evora.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.evora.dto.drop.DropOverviewResponse;
import pe.evora.dto.drop.DropRequest;
import pe.evora.dto.drop.DropResponse;
import pe.evora.exception.AppException;
import pe.evora.mapper.ProductMapper;
import pe.evora.model.Drop;
import pe.evora.model.enums.ProductStatus;
import pe.evora.repository.DropRepository;
import pe.evora.repository.ProductRepository;

import java.time.Instant;
import java.util.List;

/** "Nuevos ingresos": lotes de prendas con fecha de publicacion. */
@Service
@RequiredArgsConstructor
public class DropService {

    private final DropRepository dropRepository;
    private final ProductRepository productRepository;

    /** Ingreso actual (con sus prendas) + proximo ingreso (para la cuenta regresiva). */
    @Transactional(readOnly = true)
    public DropOverviewResponse overview() {
        Instant now = Instant.now();
        Drop current = dropRepository.findFirstByReleaseAtLessThanEqualOrderByReleaseAtDesc(now).orElse(null);
        Drop next = dropRepository.findFirstByReleaseAtGreaterThanOrderByReleaseAtAsc(now).orElse(null);
        var products = current == null ? List.<pe.evora.dto.product.ProductCardResponse>of()
                : productRepository.findByDropIdAndActiveTrueOrderByCreatedAtDesc(current.getId()).stream()
                        // primero las disponibles, luego apartadas y al final las vendidas (con su sello)
                        .sorted(java.util.Comparator.comparing(p -> p.getStatus().ordinal()))
                        .map(ProductMapper::toCard)
                        .toList();
        return new DropOverviewResponse(
                current != null ? toResponse(current) : null,
                products,
                next != null ? toResponse(next) : null);
    }

    // ======================= ADMIN =======================

    @Transactional(readOnly = true)
    public List<DropResponse> listAll() {
        return dropRepository.findAllByOrderByReleaseAtDesc().stream().map(this::toResponse).toList();
    }

    @Transactional
    public DropResponse create(DropRequest req) {
        Drop d = new Drop();
        apply(d, req);
        dropRepository.save(d);
        return toResponse(d);
    }

    @Transactional
    public DropResponse update(Long id, DropRequest req) {
        Drop d = find(id);
        apply(d, req);
        return toResponse(d);
    }

    /** Solo se borra si esta vacio, para no dejar prendas "huerfanas" por error. */
    @Transactional
    public void delete(Long id) {
        Drop d = find(id);
        if (productRepository.countByDropIdAndActiveTrue(id) > 0) {
            throw AppException.conflict("DROP_NOT_EMPTY", "Este ingreso tiene prendas. Muévelas a otro ingreso primero.");
        }
        dropRepository.delete(d);
    }

    private void apply(Drop d, DropRequest req) {
        d.setTitle(req.title().trim());
        d.setDescription(req.description());
        d.setReleaseAt(req.releaseAt());
    }

    private DropResponse toResponse(Drop d) {
        return new DropResponse(
                d.getId(), d.getTitle(), d.getDescription(), d.getReleaseAt(),
                !d.getReleaseAt().isAfter(Instant.now()),
                productRepository.countByDropIdAndActiveTrue(d.getId()),
                productRepository.countByDropIdAndActiveTrueAndStatus(d.getId(), ProductStatus.SOLD));
    }

    private Drop find(Long id) {
        return dropRepository.findById(id)
                .orElseThrow(() -> AppException.notFound("DROP_NOT_FOUND", "Ingreso no encontrado"));
    }
}
