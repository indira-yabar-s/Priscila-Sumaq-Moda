package pe.evora.dto.order;

import jakarta.validation.constraints.*;
import pe.evora.model.enums.DeliveryType;
import pe.evora.model.enums.PaymentMethod;

import java.util.List;

/** Apartar prendas = crear pedido. Los campos de entrega se validan segun el tipo en el servicio. */
public record CreateOrderRequest(
        @NotBlank(message = "El nombre es obligatorio") @Size(max = 100) String customerName,

        @NotBlank(message = "El celular es obligatorio")
        @Pattern(regexp = "^9\\d{8}$", message = "Celular inválido (9 dígitos, empieza con 9)")
        String customerPhone,

        @Email(message = "Correo inválido") @Size(max = 120) String customerEmail, // opcional

        @NotNull(message = "Elige cómo recibes tu pedido") DeliveryType deliveryType,

        // LIMA
        Long zoneId,
        @Size(max = 200) String address,
        @Size(max = 80) String district,
        @Size(max = 200) String reference,

        // PROVINCE
        @Size(max = 60) String department,
        @Size(max = 60) String province,
        @Size(max = 60) String agency,
        @Pattern(regexp = "^$|^\\d{8}$", message = "DNI inválido (8 dígitos)") String recipientDni,

        @NotNull(message = "Elige el método de pago") PaymentMethod paymentMethod,

        @NotEmpty(message = "Tu bolsa está vacía")
        @Size(max = 20, message = "Máximo 20 prendas por pedido")
        List<@NotNull Long> productIds
) {}
