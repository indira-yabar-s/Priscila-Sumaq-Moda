package pe.evora.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;

/** Ajustes de la tienda que el admin cambia sin tocar codigo. Hay una sola fila (id = 1). */
@Entity
@Table(name = "store_settings")
@Getter
@Setter
@NoArgsConstructor
public class StoreSettings {

    public static final long SINGLETON_ID = 1L;

    @Id
    private Long id = SINGLETON_ID;

    /** Delivery en Lima gratis desde este monto (null = nunca gratis). */
    @Column(precision = 10, scale = 2)
    private BigDecimal freeShippingFrom;

    // --- Live de TikTok ---
    @Column(nullable = false)
    private boolean liveActive = false;

    @Column(length = 1000)
    private String liveUrl;

    private String liveTitle;

    private Instant liveStartedAt;
}
