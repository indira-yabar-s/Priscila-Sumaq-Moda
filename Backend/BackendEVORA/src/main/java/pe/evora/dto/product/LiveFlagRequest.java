package pe.evora.dto.product;

import jakarta.validation.constraints.NotNull;

public record LiveFlagRequest(@NotNull Boolean inLive) {}
