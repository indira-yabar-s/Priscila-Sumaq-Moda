package pe.evora.dto.order;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** El cliente avisa que ya pago por Yape/Plin/transferencia. Se identifica con su celular. */
public record SubmitPaymentRequest(
        @NotBlank(message = "El celular es obligatorio")
        @Pattern(regexp = "^9\\d{8}$", message = "Celular inválido")
        String phone,
        @NotBlank(message = "El número de operación es obligatorio") @Size(max = 40) String operationNumber,
        @Size(max = 1000) String proofUrl // foto del comprobante (opcional)
) {}
