package pe.evora.mapper;

import pe.evora.dto.shipping.ShippingZoneResponse;
import pe.evora.model.ShippingZone;

public final class ShippingZoneMapper {

    private ShippingZoneMapper() {}

    public static ShippingZoneResponse toResponse(ShippingZone z) {
        return new ShippingZoneResponse(z.getId(), z.getName(), z.getPrice(), z.getDistricts(), z.getSortOrder(), z.isActive());
    }
}
