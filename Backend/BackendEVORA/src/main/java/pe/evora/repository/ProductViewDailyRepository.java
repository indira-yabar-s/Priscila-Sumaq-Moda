package pe.evora.repository;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import pe.evora.model.ProductViewDaily;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ProductViewDailyRepository extends JpaRepository<ProductViewDaily, Long> {

    /**
     * Suma 1 vista. "on conflict" (PostgreSQL) evita errores si dos personas
     * abren la prenda al mismo tiempo: crea la fila o le suma 1.
     */
    @Modifying
    @Query(value = """
            insert into product_view_daily (product_id, view_date, views)
            values (:productId, :day, 1)
            on conflict (product_id, view_date)
            do update set views = product_view_daily.views + 1
            """, nativeQuery = true)
    int increment(@Param("productId") Long productId, @Param("day") LocalDate day);

    Optional<ProductViewDaily> findByProductIdAndViewDate(Long productId, LocalDate viewDate);

    /** Mas vistas del dia (para el panel). */
    @Query("select v from ProductViewDaily v join fetch v.product where v.viewDate = :day order by v.views desc")
    List<ProductViewDaily> topOfDay(@Param("day") LocalDate day, Pageable pageable);
}
