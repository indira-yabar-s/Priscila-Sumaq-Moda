package pe.evora.dto.product;

import jakarta.validation.constraints.NotNull;
import pe.evora.model.enums.ProductStatus;

/** El admin marca a mano: "vendida en el puesto" o "volver a disponible". */
public record StatusRequest(@NotNull(message = "Indica el estado") ProductStatus status) {}
