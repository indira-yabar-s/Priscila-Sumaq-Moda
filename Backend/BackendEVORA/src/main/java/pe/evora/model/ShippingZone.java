package pe.evora.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/** Zona de delivery en Lima con su precio: "Lima Norte - S/ 8". El admin las edita. */
@Entity
@Table(name = "shipping_zones")
@Getter
@Setter
@NoArgsConstructor
public class ShippingZone {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    /** Distritos que incluye, separados por coma (para que el cliente ubique su zona). */
    @Column(columnDefinition = "TEXT")
    private String districts;

    @Column(nullable = false)
    private int sortOrder;

    @Column(nullable = false)
    private boolean active = true;
}
