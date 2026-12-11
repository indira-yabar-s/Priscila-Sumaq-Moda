package pe.evora.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import pe.evora.model.Product;
import pe.evora.model.enums.GarmentStyle;
import pe.evora.model.enums.ProductStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    Optional<Product> findBySlug(String slug);

    boolean existsBySlug(String slug);

    /**
     * Prenda visible en la tienda: activa y cuyo ingreso ya se publico (o sin ingreso).
     */
    @Query("""
            select p from Product p left join p.drop d
            where p.slug = :slug and p.active = true
              and (d.id is null or d.releaseAt <= :now)
            """)
    Optional<Product> findVisibleBySlug(@Param("slug") String slug, @Param("now") Instant now);

    /**
     * Catalogo con filtros. Usamos '' (texto vacio) en vez de null para "sin filtro"
     * porque PostgreSQL no sabe el tipo de un parametro null dentro de lower(...).
     * La categoria incluye a sus hijas: "mujer" trae vestidos, blusas, etc.
     */
    @Query("""
            select p from Product p
              left join p.category c
              left join c.parent pc
              left join p.drop d
            where p.active = true
              and (d.id is null or d.releaseAt <= :now)
              and p.status in :statuses
              and (:categorySlug = '' or c.slug = :categorySlug or pc.slug = :categorySlug)
              and (:style is null or p.style = :style)
              and (:q = '' or lower(p.name) like lower(concat('%', :q, '%'))
                           or lower(coalesce(p.brand, '')) like lower(concat('%', :q, '%')))
              and (:size = '' or lower(p.size) = lower(:size))
              and p.price >= :minPrice and p.price <= :maxPrice
            """)
    Page<Product> searchCatalog(@Param("categorySlug") String categorySlug,
                                @Param("style") GarmentStyle style,
                                @Param("q") String q,
                                @Param("size") String size,
                                @Param("minPrice") BigDecimal minPrice,
                                @Param("maxPrice") BigDecimal maxPrice,
                                @Param("statuses") Collection<ProductStatus> statuses,
                                @Param("now") Instant now,
                                Pageable pageable);

    /** Tallas que existen entre las prendas disponibles (para el filtro). */
    @Query("""
            select distinct p.size from Product p left join p.drop d
            where p.active = true and p.status <> pe.evora.model.enums.ProductStatus.SOLD
              and (d.id is null or d.releaseAt <= :now)
            order by p.size
            """)
    List<String> availableSizes(@Param("now") Instant now);

    /** Prendas de un ingreso (incluye vendidas, para mostrar el sello VENDIDO). */
    List<Product> findByDropIdAndActiveTrueOrderByCreatedAtDesc(Long dropId);

    long countByDropIdAndActiveTrue(Long dropId);

    long countByDropIdAndActiveTrueAndStatus(Long dropId, ProductStatus status);

    /** Prendas que se estan mostrando en el live. */
    List<Product> findByInLiveTrueAndActiveTrueOrderByIdAsc();

    @Modifying
    @Query("update Product p set p.inLive = false where p.inLive = true")
    int clearLive();

    /** Vendidas recientemente (para "Se fueron volando"). */
    @Query("""
            select p from Product p
            where p.active = true and p.status = pe.evora.model.enums.ProductStatus.SOLD
              and p.soldAt >= :from
            order by p.soldAt desc
            """)
    List<Product> recentlySold(@Param("from") Instant from, Pageable pageable);

    /** Para el panel: filtro por estado y texto. */
    @Query("""
            select p from Product p
            where (:status is null or p.status = :status)
              and (:q = '' or lower(p.name) like lower(concat('%', :q, '%')))
            """)
    Page<Product> adminSearch(@Param("status") ProductStatus status, @Param("q") String q, Pageable pageable);

    long countByActiveTrueAndStatus(ProductStatus status);

    long countByStatusAndSoldAtGreaterThanEqual(ProductStatus status, Instant from);

    long countByCategoryIdAndActiveTrueAndStatusNot(Long categoryId, ProductStatus status);

    /** Apartadas varias veces pero siguen disponibles: quiza el precio o las fotos no convencen. */
    @Query("""
            select p from Product p
            where p.active = true and p.status = pe.evora.model.enums.ProductStatus.AVAILABLE
              and p.reservedCount >= :min
            order by p.reservedCount desc
            """)
    List<Product> reservedButNotSold(@Param("min") int min, Pageable pageable);
}
