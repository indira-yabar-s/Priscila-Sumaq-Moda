package pe.evora.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import pe.evora.model.Order;
import pe.evora.model.enums.OrderStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    Optional<Order> findByCodeAndCustomerPhone(String code, String phone);

    boolean existsByCode(String code);

    Page<Order> findByUserEmailIgnoreCase(String email, Pageable pageable);

    Page<Order> findByStatus(OrderStatus status, Pageable pageable);

    /** Apartados sin pagar cuyo plazo ya vencio. */
    List<Order> findByStatusAndExpiresAtBefore(OrderStatus status, Instant now);

    long countByStatus(OrderStatus status);

    long countByCreatedAtGreaterThanEqual(Instant from);

    long countByStatusInAndCreatedAtGreaterThanEqual(Collection<OrderStatus> statuses, Instant from);

    /** Suma de ventas (pedidos en los estados dados) desde una fecha. */
    @Query("select coalesce(sum(o.total), 0) from Order o where o.status in :statuses and o.createdAt >= :from")
    BigDecimal sumTotalSince(@Param("statuses") Collection<OrderStatus> statuses, @Param("from") Instant from);
}
