package pe.evora.service;

import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Cada minuto libera los apartados que no se pagaron a tiempo. */
@Component
@RequiredArgsConstructor
public class OrderExpirationJob {

    private final OrderService orderService;

    @Scheduled(fixedDelayString = "${app.orders.expiration-check-ms:60000}",
               initialDelayString = "${app.orders.expiration-check-ms:60000}")
    public void cancelExpiredOrders() {
        orderService.cancelExpiredOrders();
    }
}
