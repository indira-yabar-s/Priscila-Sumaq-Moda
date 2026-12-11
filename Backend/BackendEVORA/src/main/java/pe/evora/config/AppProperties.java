package pe.evora.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.math.BigDecimal;
import java.util.List;

/**
 * Todas las propiedades "app.*" del application.properties en un solo objeto.
 * Ejemplo: app.orders.reservation-minutes=30  ->  props.orders().reservationMinutes()
 */
@ConfigurationProperties(prefix = "app")
public record AppProperties(
        Jwt jwt,
        Cors cors,
        Orders orders,
        Admin admin,
        Payment payment,
        Catalog catalog
) {
    public record Jwt(String secret, long expirationMs) {}

    public record Cors(List<String> allowedOrigins) {}

    /**
     * reservationMinutes: minutos que una prenda queda apartada esperando el pago.
     * defaultFreeShippingFrom: monto inicial para delivery gratis (luego se edita en el admin).
     */
    public record Orders(int reservationMinutes, long expirationCheckMs, BigDecimal defaultFreeShippingFrom) {}

    public record Admin(String email, String password, String fullName) {}

    public record Payment(
            String yapeNumber,
            String plinNumber,
            String accountHolder,
            String bankName,
            String bankAccount,
            String bankCci,
            boolean cardEnabled
    ) {}

    /** seedEnabled: carga las prendas reales si faltan (RealCatalog) y borra las de ejemplo. */
    public record Catalog(boolean seedEnabled) {}
}
