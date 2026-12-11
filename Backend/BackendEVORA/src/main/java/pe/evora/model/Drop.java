package pe.evora.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

/**
 * "Nuevo ingreso": un lote de prendas que se publica en una fecha.
 * Las prendas de un ingreso con fecha futura NO se ven en la tienda hasta esa fecha
 * (asi se puede cargar todo antes y mostrar la cuenta regresiva).
 */
@Entity
@Table(name = "drops")
@Getter
@Setter
@NoArgsConstructor
public class Drop {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title; // "Ingreso del viernes"

    @Column(columnDefinition = "TEXT")
    private String description;

    /** Momento en que las prendas aparecen en la tienda. */
    @Column(nullable = false)
    private Instant releaseAt;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        createdAt = Instant.now();
    }
}
