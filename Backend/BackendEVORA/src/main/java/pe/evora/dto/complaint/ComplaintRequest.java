package pe.evora.dto.complaint;

import jakarta.validation.constraints.*;
import pe.evora.model.enums.ComplaintType;

import java.math.BigDecimal;

public record ComplaintRequest(
        @NotNull(message = "Elige reclamo o queja") ComplaintType type,
        @NotBlank(message = "El nombre es obligatorio") @Size(max = 100) String consumerName,
        @NotBlank(message = "El tipo de documento es obligatorio") @Size(max = 20) String documentType,
        @NotBlank(message = "El número de documento es obligatorio") @Size(max = 20) String documentNumber,
        @NotBlank(message = "El correo es obligatorio") @Email(message = "Correo inválido") String email,
        @Size(max = 20) String phone,
        @Size(max = 200) String address,
        @Size(max = 20) String orderCode,
        @NotBlank(message = "Describe el producto o servicio") @Size(max = 200) String itemDescription,
        @DecimalMin(value = "0.00", message = "Monto inválido") BigDecimal amount,
        @NotBlank(message = "Cuéntanos qué pasó") @Size(max = 3000) String detail,
        @NotBlank(message = "Indica qué solicitas") @Size(max = 2000) String consumerRequest
) {}
