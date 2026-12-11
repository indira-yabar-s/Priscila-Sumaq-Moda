package pe.evora.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.evora.dto.dashboard.DashboardResponse;
import pe.evora.dto.dashboard.DashboardResponse.Inventory;
import pe.evora.dto.dashboard.DashboardResponse.ProductMetric;
import pe.evora.dto.dashboard.DashboardResponse.Reservations;
import pe.evora.mapper.OrderMapper;
import pe.evora.mapper.ProductMapper;
import pe.evora.model.enums.ComplaintStatus;
import pe.evora.model.enums.OrderStatus;
import pe.evora.model.enums.ProductStatus;
import pe.evora.repository.ComplaintRepository;
import pe.evora.repository.OrderRepository;
import pe.evora.repository.ProductRepository;
import pe.evora.repository.ProductViewDailyRepository;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class DashboardService {

    /** Contamos como venta todo pedido con pago aprobado (aunque ya se haya enviado o entregado). */
    private static final Set<OrderStatus> SOLD = EnumSet.of(OrderStatus.PAID, OrderStatus.SHIPPED, OrderStatus.DELIVERED);

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final ProductViewDailyRepository viewRepository;
    private final ComplaintRepository complaintRepository;

    @Transactional(readOnly = true)
    public DashboardResponse summary() {
        LocalDate today = LocalDate.now(ProductService.LIMA);
        Instant startOfDay = today.atStartOfDay(ProductService.LIMA).toInstant();
        Instant startOfMonth = today.withDayOfMonth(1).atStartOfDay(ProductService.LIMA).toInstant();
        Instant last30 = Instant.now().minus(Duration.ofDays(30));

        // Apartados de los ultimos 30 dias y cuantos terminaron en compra
        long total = orderRepository.countByCreatedAtGreaterThanEqual(last30);
        long converted = orderRepository.countByStatusInAndCreatedAtGreaterThanEqual(SOLD, last30);
        long cancelled = orderRepository.countByStatusInAndCreatedAtGreaterThanEqual(EnumSet.of(OrderStatus.CANCELLED), last30);
        double rate = total == 0 ? 0.0 : Math.round(converted * 1000.0 / total) / 10.0; // 1 decimal

        List<ProductMetric> notSold = productRepository.reservedButNotSold(2, PageRequest.of(0, 5)).stream()
                .map(p -> new ProductMetric(p.getId(), p.getSlug(), p.getName(), ProductMapper.cover(p), p.getReservedCount()))
                .toList();

        List<ProductMetric> viewed = viewRepository.topOfDay(today, PageRequest.of(0, 5)).stream()
                .map(v -> new ProductMetric(v.getProduct().getId(), v.getProduct().getSlug(), v.getProduct().getName(),
                        ProductMapper.cover(v.getProduct()), v.getViews()))
                .toList();

        var recent = orderRepository.findAll(PageRequest.of(0, 6, Sort.by(Sort.Direction.DESC, "createdAt")))
                .map(OrderMapper::toResponse)
                .getContent();

        return new DashboardResponse(
                orderRepository.sumTotalSince(SOLD, startOfDay),
                orderRepository.sumTotalSince(SOLD, startOfMonth),
                orderRepository.countByStatusInAndCreatedAtGreaterThanEqual(SOLD, startOfMonth),
                orderRepository.countByStatus(OrderStatus.PAYMENT_REVIEW),
                orderRepository.countByStatus(OrderStatus.PENDING_PAYMENT),
                orderRepository.countByStatus(OrderStatus.PAID),
                complaintRepository.countByStatus(ComplaintStatus.OPEN),
                new Inventory(
                        productRepository.countByActiveTrueAndStatus(ProductStatus.AVAILABLE),
                        productRepository.countByActiveTrueAndStatus(ProductStatus.RESERVED),
                        productRepository.countByStatusAndSoldAtGreaterThanEqual(ProductStatus.SOLD, startOfMonth)),
                new Reservations(total, converted, cancelled, rate),
                notSold,
                viewed,
                recent
        );
    }
}
