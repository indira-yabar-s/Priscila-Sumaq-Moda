package pe.evora.dto.shipping;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record ShippingZoneRequest(
        @NotBlank(message = "El nombre es obligatorio") @Size(max = 60) String name,
        @NotNull(message = "El precio es obligatorio") @DecimalMin("0.00") BigDecimal price,
        @Size(max = 1000) String districts,
        @Min(0) int sortOrder,
        Boolean active
) {}
