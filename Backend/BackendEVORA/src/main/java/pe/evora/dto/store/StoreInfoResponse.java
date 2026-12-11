package pe.evora.dto.store;

import pe.evora.dto.shipping.ShippingZoneResponse;

import java.math.BigDecimal;
import java.util.List;

/** Datos generales que el frontend necesita al cargar (envios, pagos, live). */
public record StoreInfoResponse(
        BigDecimal freeShippingFrom,
        int reservationMinutes,
        List<ShippingZoneResponse> zones,
        PaymentInfoResponse payment,
        boolean liveActive,
        String liveUrl,
        String liveTitle
) {}
