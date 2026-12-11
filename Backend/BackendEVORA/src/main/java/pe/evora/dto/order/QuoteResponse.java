package pe.evora.dto.order;

import java.math.BigDecimal;
import java.util.List;

/**
 * Total calculado por el backend (la fuente de verdad del precio).
 * unavailableIds: prendas de la bolsa que ya no estan disponibles (apartadas o vendidas).
 */
public record QuoteResponse(
        BigDecimal subtotal,
        BigDecimal shippingCost,
        BigDecimal total,
        BigDecimal freeShippingFrom,
        BigDecimal missingForFreeShipping, // cuanto falta para el delivery gratis (0 si ya aplica)
        boolean freeShippingApplied,
        String shippingNote,
        List<Long> unavailableIds
) {}
