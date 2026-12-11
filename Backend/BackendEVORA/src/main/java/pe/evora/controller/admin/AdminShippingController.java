package pe.evora.controller.admin;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import pe.evora.dto.shipping.ShippingZoneRequest;
import pe.evora.dto.shipping.ShippingZoneResponse;
import pe.evora.service.ShippingService;

import java.util.List;

@RestController
@RequestMapping("/api/admin/shipping-zones")
@RequiredArgsConstructor
public class AdminShippingController {

    private final ShippingService shippingService;

    @GetMapping
    public List<ShippingZoneResponse> list() {
        return shippingService.listAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ShippingZoneResponse create(@Valid @RequestBody ShippingZoneRequest req) {
        return shippingService.create(req);
    }

    @PutMapping("/{id}")
    public ShippingZoneResponse update(@PathVariable Long id, @Valid @RequestBody ShippingZoneRequest req) {
        return shippingService.update(id, req);
    }
}
