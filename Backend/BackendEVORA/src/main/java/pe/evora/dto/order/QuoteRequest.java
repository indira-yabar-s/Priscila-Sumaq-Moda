package pe.evora.dto.order;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import pe.evora.model.enums.DeliveryType;

import java.util.List;

/** Para calcular el total en la bolsa/checkout sin apartar nada. deliveryType null = solo subtotal. */
public record QuoteRequest(
        @NotEmpty List<@NotNull Long> productIds,
        DeliveryType deliveryType,
        Long zoneId
) {}
