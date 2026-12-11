package pe.evora.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import pe.evora.model.enums.GarmentCondition;
import pe.evora.model.enums.GarmentStyle;
import pe.evora.model.enums.ProductStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/** Una prenda (o un par de zapatillas). Es unica: no hay otra igual. */
@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name; // "Vestido floral de lino"

    /** Texto para la URL: /prenda/vestido-floral-de-lino-k3m9 (se genera solo). */
    @Column(nullable = false, unique = true)
    private String slug;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    /** Talla tal como viene en la etiqueta: "M", "32", "38 EU"... */
    @Column(nullable = false, length = 30)
    private String size;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private GarmentCondition garmentCondition = GarmentCondition.NEW_WITH_TAGS;

    /** Tendencia o Clasicos (null = sin estilo). */
    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private GarmentStyle style;

    /** Imperfecciones que el cliente debe saber antes de apartar (opcional). */
    @Column(length = 500)
    private String details;

    /** Foto de ese detalle (opcional). */
    @Column(length = 1000)
    private String detailsPhotoUrl;

    private String brand; // marca (sobre todo en zapatillas)
    private String model; // modelo de zapatilla, ej. "Air Max 90"

    // --- Medidas opcionales en cm (solo cuando valga la pena medir) ---
    private Integer chestCm;  // ancho de pecho / busto
    private Integer waistCm;  // cintura
    private Integer lengthCm; // largo total

    /** Fotos en orden (la primera es la portada). */
    @ElementCollection
    @CollectionTable(name = "product_media", joinColumns = @JoinColumn(name = "product_id"))
    @OrderColumn(name = "position")
    @Column(name = "url", nullable = false, length = 1000)
    private List<String> mediaUrls = new ArrayList<>();

    /** Video corto opcional (URL de un video subido o de TikTok). */
    @Column(length = 1000)
    private String videoUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private Category category;

    /** Ingreso al que pertenece (null = siempre visible). */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "drop_id")
    private Drop drop;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ProductStatus status = ProductStatus.AVAILABLE;

    /** false = oculta (borrador). */
    @Column(nullable = false)
    private boolean active = true;

    /** Se esta mostrando en el live de TikTok ahora mismo. */
    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean inLive = false;

    /** Cuantas veces la apartaron (metrica para el admin: apartan pero no compran). */
    @Column(nullable = false, columnDefinition = "integer default 0")
    private int reservedCount = 0;

    private Instant soldAt;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    /**
     * Bloqueo optimista: si dos personas aparten la misma prenda al mismo tiempo,
     * la segunda falla en vez de quedarse las dos con la misma pieza.
     */
    @Version
    private Long version;

    @PrePersist
    void onCreate() {
        createdAt = Instant.now();
    }
}
