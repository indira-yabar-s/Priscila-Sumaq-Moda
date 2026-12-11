package pe.evora.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

/** Cuantas veces se vio una prenda en un dia (para "Vista 12 veces hoy"). */
@Entity
@Table(name = "product_view_daily",
        uniqueConstraints = @UniqueConstraint(columnNames = {"product_id", "view_date"}))
@Getter
@Setter
@NoArgsConstructor
public class ProductViewDaily {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id")
    private Product product;

    @Column(name = "view_date", nullable = false)
    private LocalDate viewDate;

    @Column(nullable = false)
    private int views;
}
