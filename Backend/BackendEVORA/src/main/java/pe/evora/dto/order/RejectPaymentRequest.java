package pe.evora.dto.order;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RejectPaymentRequest(
        @NotBlank(message = "Indica el motivo") @Size(max = 200) String reason
) {}
