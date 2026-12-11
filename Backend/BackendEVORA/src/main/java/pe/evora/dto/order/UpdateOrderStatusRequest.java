package pe.evora.dto.order;

import jakarta.validation.constraints.NotNull;
import pe.evora.model.enums.OrderStatus;

public record UpdateOrderStatusRequest(@NotNull(message = "Falta el estado") OrderStatus status) {}
