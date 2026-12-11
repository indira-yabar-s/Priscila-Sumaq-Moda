package pe.evora.controller.admin;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import pe.evora.dto.common.PageResponse;
import pe.evora.dto.order.OrderResponse;
import pe.evora.dto.order.RejectPaymentRequest;
import pe.evora.dto.order.UpdateOrderStatusRequest;
import pe.evora.model.enums.OrderStatus;
import pe.evora.service.OrderService;

@RestController
@RequestMapping("/api/admin/orders")
@RequiredArgsConstructor
public class AdminOrderController {

    private final OrderService orderService;

    /** GET /api/admin/orders?status=PAYMENT_REVIEW&page=1&size=10 */
    @GetMapping
    public PageResponse<OrderResponse> list(@RequestParam(required = false) OrderStatus status,
                                            @RequestParam(defaultValue = "1") int page,
                                            @RequestParam(defaultValue = "10") int size) {
        return orderService.list(status, page, size);
    }

    @GetMapping("/{id}")
    public OrderResponse get(@PathVariable Long id) {
        return orderService.get(id);
    }

    @PatchMapping("/{id}/status")
    public OrderResponse updateStatus(@PathVariable Long id, @Valid @RequestBody UpdateOrderStatusRequest req) {
        return orderService.updateStatus(id, req.status());
    }

    @PatchMapping("/{id}/payment/approve")
    public OrderResponse approvePayment(@PathVariable Long id) {
        return orderService.approvePayment(id);
    }

    @PatchMapping("/{id}/payment/reject")
    public OrderResponse rejectPayment(@PathVariable Long id, @Valid @RequestBody RejectPaymentRequest req) {
        return orderService.rejectPayment(id, req.reason());
    }
}
