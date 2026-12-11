package pe.evora.dto.drop;

import pe.evora.dto.product.ProductCardResponse;

import java.util.List;

/**
 * Para la tienda: el ingreso actual con sus prendas (incluidas las vendidas, con su sello)
 * y el proximo ingreso para la cuenta regresiva. Cualquiera puede ser null.
 */
public record DropOverviewResponse(
        DropResponse current,
        List<ProductCardResponse> currentProducts,
        DropResponse next
) {}
