package pe.evora.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import pe.evora.dto.common.PageResponse;
import pe.evora.dto.order.*;
import pe.evora.service.OrderService;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    /** Calcula el total de la bolsa (envio incluido) y avisa si alguna prenda ya no esta disponible. */
    @PostMapping("/quote")
    public QuoteResponse quote(@Valid @RequestBody QuoteRequest req) {
        return orderService.quote(req);
    }

    /** Apartar = crear pedido. Funciona sin cuenta; si viene con token, se asocia a la cuenta. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse create(@Valid @RequestBody CreateOrderRequest req,
                                @AuthenticationPrincipal UserDetails user) {
        String email = user != null ? user.getUsername() : null;
        return orderService.create(req, email);
    }

    /** Rastrear: GET /api/orders/track?code=EV-XXXXXX&phone=987654321 */
    @GetMapping("/track")
    public OrderResponse track(@RequestParam String code, @RequestParam String phone) {
        return orderService.track(code, phone);
    }

    /** El cliente informa su pago (numero de operacion + comprobante opcional). */
    @PostMapping("/{code}/payment")
    public OrderResponse submitPayment(@PathVariable String code, @Valid @RequestBody SubmitPaymentRequest req) {
        return orderService.submitPayment(code, req);
    }

    /** Mis pedidos (requiere login). */
    @GetMapping("/me")
    public PageResponse<OrderResponse> myOrders(@AuthenticationPrincipal UserDetails user,
                                                @RequestParam(defaultValue = "1") int page,
                                                @RequestParam(defaultValue = "10") int size) {
        return orderService.myOrders(user.getUsername(), page, size);
    }
}
