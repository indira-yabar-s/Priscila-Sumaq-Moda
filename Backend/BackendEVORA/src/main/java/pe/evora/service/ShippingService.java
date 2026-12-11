package pe.evora.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.evora.dto.shipping.ShippingZoneRequest;
import pe.evora.dto.shipping.ShippingZoneResponse;
import pe.evora.exception.AppException;
import pe.evora.mapper.ShippingZoneMapper;
import pe.evora.model.ShippingZone;
import pe.evora.repository.ShippingZoneRepository;

import java.util.List;

/** Zonas de delivery en Lima (el admin define nombres, distritos y precios). */
@Service
@RequiredArgsConstructor
public class ShippingService {

    private final ShippingZoneRepository zoneRepository;

    @Transactional(readOnly = true)
    public List<ShippingZoneResponse> listAll() {
        return zoneRepository.findAllByOrderBySortOrderAscNameAsc().stream().map(ShippingZoneMapper::toResponse).toList();
    }

    @Transactional
    public ShippingZoneResponse create(ShippingZoneRequest req) {
        ShippingZone z = new ShippingZone();
        apply(z, req);
        zoneRepository.save(z);
        return ShippingZoneMapper.toResponse(z);
    }

    @Transactional
    public ShippingZoneResponse update(Long id, ShippingZoneRequest req) {
        ShippingZone z = zoneRepository.findById(id)
                .orElseThrow(() -> AppException.notFound("ZONE_NOT_FOUND", "Zona no encontrada"));
        apply(z, req);
        return ShippingZoneMapper.toResponse(z);
    }

    private void apply(ShippingZone z, ShippingZoneRequest req) {
        z.setName(req.name().trim());
        z.setPrice(req.price());
        z.setDistricts(req.districts());
        z.setSortOrder(req.sortOrder());
        z.setActive(req.active() == null || req.active());
    }
}
