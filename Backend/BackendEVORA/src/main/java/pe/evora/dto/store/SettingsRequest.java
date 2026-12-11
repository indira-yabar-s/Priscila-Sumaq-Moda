package pe.evora.dto.store;

import jakarta.validation.constraints.DecimalMin;

import java.math.BigDecimal;

/** freeShippingFrom null = el delivery nunca es gratis. */
public record SettingsRequest(@DecimalMin("0.00") BigDecimal freeShippingFrom) {}
