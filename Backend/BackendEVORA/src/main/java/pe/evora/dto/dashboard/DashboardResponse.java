package pe.evora.dto.dashboard;

import pe.evora.dto.order.OrderResponse;

import java.math.BigDecimal;
import java.util.List;

/** Resumen para la pantalla principal del panel admin. */
public record DashboardResponse(
        BigDecimal salesToday,
        BigDecimal salesMonth,
        long paidOrdersMonth,
        long paymentsToReview,   // PAYMENT_REVIEW: revisar comprobante
        long activeReservations, // PENDING_PAYMENT: apartados corriendo
        long ordersToShip,       // PAID: preparar y entregar
        long openComplaints,
        Inventory inventory,
        Reservations reservations,
        List<ProductMetric> reservedButNotSold,
        List<ProductMetric> mostViewedToday,
        List<OrderResponse> recentOrders
) {
    public record Inventory(long available, long reserved, long soldThisMonth) {}

    /** Apartados de los ultimos 30 dias: cuantos terminaron en compra. */
    public record Reservations(long total, long converted, long cancelled, double conversionRate) {}

    public record ProductMetric(Long productId, String slug, String name, String imageUrl, long value) {}
}
