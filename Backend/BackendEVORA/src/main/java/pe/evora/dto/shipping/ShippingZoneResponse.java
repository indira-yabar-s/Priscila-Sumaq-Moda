package pe.evora.dto.shipping;

import java.math.BigDecimal;

public record ShippingZoneResponse(Long id, String name, BigDecimal price, String districts, int sortOrder, boolean active) {}
