package pe.evora.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.evora.config.AppProperties;
import pe.evora.dto.common.PageResponse;
import pe.evora.dto.order.*;
import pe.evora.exception.AppException;
import pe.evora.mapper.OrderMapper;
import pe.evora.mapper.ProductMapper;
import pe.evora.model.*;
import pe.evora.model.enums.*;
import pe.evora.repository.OrderRepository;
import pe.evora.repository.ProductRepository;
import pe.evora.repository.ShippingZoneRepository;
import pe.evora.repository.UserRepository;
import pe.evora.util.Pages;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.*;

/**
 * Pedidos. En EVORA "apartar" = crear un pedido: las prendas quedan RESERVED
 * unos minutos (app.orders.reservation-minutes) mientras el cliente paga.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class OrderService {

    // Sin letras/numeros que se confunden (O/0, I/1, L)
    private static final String CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    /** Cambios de estado que el admin puede hacer a mano. PAID solo llega aprobando el pago. */
    private static final Map<OrderStatus, Set<OrderStatus>> ALLOWED_TRANSITIONS = Map.of(
            OrderStatus.PENDING_PAYMENT, EnumSet.of(OrderStatus.CANCELLED),
            OrderStatus.PAYMENT_REVIEW, EnumSet.of(OrderStatus.CANCELLED),
            OrderStatus.PAID, EnumSet.of(OrderStatus.SHIPPED, OrderStatus.CANCELLED),
            OrderStatus.SHIPPED, EnumSet.of(OrderStatus.DELIVERED)
    );

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final ShippingZoneRepository zoneRepository;
    private final UserRepository userRepository;
    private final StoreSettingsService settingsService;
    private final AppProperties props;

    // ======================= TIENDA (publico) =======================

    /** Total de la bolsa sin apartar nada. Tambien avisa que prendas ya no estan disponibles. */
    @Transactional
    public QuoteResponse quote(QuoteRequest req) {
        List<Product> products = productRepository.findAllById(new LinkedHashSet<>(req.productIds()));
        List<Long> unavailable = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;
        Set<Long> found = new HashSet<>();
        for (Product p : products) {
            found.add(p.getId());
            if (isAvailable(p)) {
                subtotal = subtotal.add(p.getPrice());
            } else {
                unavailable.add(p.getId());
            }
        }
        req.productIds().stream().filter(id -> !found.contains(id)).forEach(unavailable::add);
        return price(subtotal, req.deliveryType(), req.zoneId(), unavailable);
    }

    /**
     * Aparta las prendas: crea el pedido y las deja RESERVED hasta expiresAt.
     * userEmail es null si compra sin cuenta.
     */
    @Transactional
    public OrderResponse create(CreateOrderRequest req, String userEmail) {
        validateDelivery(req);
        validatePaymentMethod(req.paymentMethod());

        Set<Long> ids = new LinkedHashSet<>(req.productIds()); // sin repetidos
        List<Product> products = productRepository.findAllById(ids);
        if (products.size() != ids.size()) {
            throw AppException.notFound("PRODUCT_NOT_FOUND", "Una de las prendas ya no existe");
        }
        for (Product p : products) {
            if (!isAvailable(p)) {
                throw AppException.conflict("PRODUCT_UNAVAILABLE",
                        "\"" + p.getName() + "\" ya fue apartada o vendida. Quítala de tu bolsa.");
            }
        }

        BigDecimal subtotal = products.stream().map(Product::getPrice).reduce(BigDecimal.ZERO, BigDecimal::add);
        QuoteResponse price = price(subtotal, req.deliveryType(), req.zoneId(), List.of());

        Order order = new Order();
        order.setCode(generateUniqueCode());
        order.setCustomerName(req.customerName().trim());
        order.setCustomerPhone(req.customerPhone());
        order.setCustomerEmail(isBlank(req.customerEmail()) ? null : req.customerEmail().trim().toLowerCase());
        order.setDeliveryType(req.deliveryType());
        switch (req.deliveryType()) {
            case LIMA -> {
                order.setZoneName(findZone(req.zoneId()).getName());
                order.setAddress(req.address().trim());
                order.setDistrict(req.district().trim());
                order.setReference(req.reference());
            }
            case PROVINCE -> {
                order.setDepartment(req.department().trim());
                order.setProvince(req.province().trim());
                order.setAgency(req.agency().trim());
                order.setRecipientDni(req.recipientDni());
            }
            case PICKUP -> { /* recoge en el puesto, no hay mas datos */ }
        }
        order.setSubtotal(price.subtotal());
        order.setShippingCost(price.shippingCost());
        order.setTotal(price.total());
        order.setStatus(OrderStatus.PENDING_PAYMENT);
        order.setExpiresAt(reservationDeadline());

        for (Product p : products) {
            // Apartar. @Version en Product evita que dos personas se queden con la misma prenda.
            p.setStatus(ProductStatus.RESERVED);
            p.setReservedCount(p.getReservedCount() + 1);

            OrderItem item = new OrderItem();
            item.setProduct(p);
            item.setProductName(p.getName());
            item.setSize(p.getSize());
            item.setImageUrl(ProductMapper.cover(p));
            item.setPrice(p.getPrice());
            order.addItem(item);
        }

        Payment payment = new Payment();
        payment.setMethod(req.paymentMethod());
        payment.setStatus(PaymentStatus.PENDING);
        payment.setAmount(price.total());
        order.attachPayment(payment);

        if (userEmail != null) {
            userRepository.findByEmailIgnoreCase(userEmail).ifPresent(order::setUser);
        }

        orderRepository.save(order);
        log.info("Apartado {} creado ({} prendas, total S/ {})", order.getCode(), products.size(), order.getTotal());
        return OrderMapper.toResponse(order);
    }

    /** Rastrear pedido con codigo + celular (asi nadie ve pedidos ajenos). */
    @Transactional(readOnly = true)
    public OrderResponse track(String code, String phone) {
        return OrderMapper.toResponse(findByCodeAndPhone(code, phone));
    }

    /** El cliente informa su pago: el apartado deja de vencer y pasa a revision. */
    @Transactional
    public OrderResponse submitPayment(String code, SubmitPaymentRequest req) {
        Order order = findByCodeAndPhone(code, req.phone());
        if (order.getStatus() != OrderStatus.PENDING_PAYMENT) {
            throw AppException.conflict("INVALID_STATE", "Este pedido no está esperando pago");
        }
        Payment payment = order.getPayment();
        if (payment.getMethod() == PaymentMethod.CARD) {
            throw AppException.conflict("INVALID_METHOD", "Los pagos con tarjeta se confirman automáticamente");
        }
        payment.setOperationNumber(req.operationNumber().trim());
        payment.setProofUrl(req.proofUrl());
        payment.setRejectionReason(null);
        payment.setStatus(PaymentStatus.IN_REVIEW);
        order.setStatus(OrderStatus.PAYMENT_REVIEW);
        order.setExpiresAt(null); // ya pago: la prenda sigue apartada mientras se revisa
        return OrderMapper.toResponse(order);
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> myOrders(String email, int page, int size) {
        return PageResponse.of(
                orderRepository.findByUserEmailIgnoreCase(email, Pages.newestFirst(page, size)),
                OrderMapper::toResponse);
    }

    // ======================= ADMIN =======================

    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> list(OrderStatus status, int page, int size) {
        var pageable = Pages.newestFirst(page, size);
        var result = status == null
                ? orderRepository.findAll(pageable)
                : orderRepository.findByStatus(status, pageable);
        return PageResponse.of(result, OrderMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public OrderResponse get(Long id) {
        return OrderMapper.toResponse(findById(id));
    }

    @Transactional
    public OrderResponse updateStatus(Long id, OrderStatus newStatus) {
        Order order = findById(id);
        Set<OrderStatus> allowed = ALLOWED_TRANSITIONS.getOrDefault(order.getStatus(), Set.of());
        if (!allowed.contains(newStatus)) {
            throw AppException.conflict("INVALID_TRANSITION",
                    "No se puede pasar de " + order.getStatus() + " a " + newStatus);
        }
        if (newStatus == OrderStatus.CANCELLED) {
            cancel(order);
        } else {
            order.setStatus(newStatus);
        }
        return OrderMapper.toResponse(order);
    }

    /** Aprueba el pago: las prendas pasan a VENDIDAS. */
    @Transactional
    public OrderResponse approvePayment(Long id) {
        Order order = findById(id);
        if (order.getStatus() != OrderStatus.PAYMENT_REVIEW && order.getStatus() != OrderStatus.PENDING_PAYMENT) {
            throw AppException.conflict("INVALID_STATE", "Este pedido no tiene un pago por aprobar");
        }
        Payment payment = order.getPayment();
        payment.setStatus(PaymentStatus.APPROVED);
        payment.setReviewedAt(Instant.now());
        order.setStatus(OrderStatus.PAID);
        order.setExpiresAt(null);
        Instant now = Instant.now();
        for (OrderItem item : order.getItems()) {
            item.getProduct().setStatus(ProductStatus.SOLD);
            item.getProduct().setSoldAt(now);
        }
        return OrderMapper.toResponse(order);
    }

    /** Rechaza el comprobante: vuelve a esperar pago con un nuevo plazo (la prenda sigue apartada). */
    @Transactional
    public OrderResponse rejectPayment(Long id, String reason) {
        Order order = findById(id);
        if (order.getStatus() != OrderStatus.PAYMENT_REVIEW) {
            throw AppException.conflict("INVALID_STATE", "Este pedido no tiene un comprobante en revisión");
        }
        Payment payment = order.getPayment();
        payment.setStatus(PaymentStatus.REJECTED);
        payment.setRejectionReason(reason);
        payment.setReviewedAt(Instant.now());
        order.setStatus(OrderStatus.PENDING_PAYMENT);
        order.setExpiresAt(reservationDeadline());
        return OrderMapper.toResponse(order);
    }

    /** Llamado por la tarea programada: libera los apartados que no se pagaron a tiempo. */
    @Transactional
    public int cancelExpiredOrders() {
        List<Order> expired = orderRepository.findByStatusAndExpiresAtBefore(OrderStatus.PENDING_PAYMENT, Instant.now());
        expired.forEach(this::cancel);
        if (!expired.isEmpty()) {
            log.info("Se liberaron {} apartados vencidos", expired.size());
        }
        return expired.size();
    }

    // ======================= Ayudantes =======================

    /** Calcula envio y total. Delivery en Lima gratis desde el monto configurado. */
    private QuoteResponse price(BigDecimal subtotal, DeliveryType type, Long zoneId, List<Long> unavailable) {
        BigDecimal freeFrom = settingsService.settings().getFreeShippingFrom();
        boolean reachesFree = freeFrom != null && subtotal.compareTo(freeFrom) >= 0;
        BigDecimal missing = freeFrom == null || reachesFree ? BigDecimal.ZERO : freeFrom.subtract(subtotal);

        BigDecimal shipping = BigDecimal.ZERO;
        boolean freeApplied = false;
        String note = null;
        if (type == DeliveryType.LIMA) {
            if (zoneId == null) {
                note = "Elige tu zona para calcular el delivery";
            } else if (reachesFree) {
                freeApplied = true;
                note = "Delivery gratis";
            } else {
                shipping = findZone(zoneId).getPrice();
            }
        } else if (type == DeliveryType.PROVINCE) {
            note = "El envío se paga al recoger en la agencia";
        } else if (type == DeliveryType.PICKUP) {
            note = "Recojo gratis en el puesto";
        }
        return new QuoteResponse(subtotal, shipping, subtotal.add(shipping), freeFrom, missing, freeApplied, note, unavailable);
    }

    /** Disponible = activa, publicada (su ingreso ya salio) y no apartada ni vendida. */
    private boolean isAvailable(Product p) {
        boolean released = p.getDrop() == null || !p.getDrop().getReleaseAt().isAfter(Instant.now());
        return p.isActive() && released && p.getStatus() == ProductStatus.AVAILABLE;
    }

    /** Cancela y libera las prendas (vuelven a estar disponibles). */
    private void cancel(Order order) {
        for (OrderItem item : order.getItems()) {
            Product p = item.getProduct();
            if (p.getStatus() != ProductStatus.AVAILABLE) {
                p.setStatus(ProductStatus.AVAILABLE);
                p.setSoldAt(null);
            }
        }
        order.setStatus(OrderStatus.CANCELLED);
        order.setExpiresAt(null);
    }

    private void validateDelivery(CreateOrderRequest req) {
        switch (req.deliveryType()) {
            case LIMA -> {
                if (req.zoneId() == null || isBlank(req.address()) || isBlank(req.district())) {
                    throw AppException.badRequest("ADDRESS_REQUIRED", "Para delivery indica tu zona, distrito y dirección");
                }
            }
            case PROVINCE -> {
                if (isBlank(req.department()) || isBlank(req.province()) || isBlank(req.agency()) || isBlank(req.recipientDni())) {
                    throw AppException.badRequest("PROVINCE_DATA_REQUIRED",
                            "Para envío a provincia indica departamento, provincia, agencia y DNI de quien recoge");
                }
            }
            case PICKUP -> { }
        }
    }

    private void validatePaymentMethod(PaymentMethod method) {
        if (method == PaymentMethod.CARD && !props.payment().cardEnabled()) {
            throw AppException.badRequest("PAYMENT_METHOD_UNAVAILABLE", "El pago con tarjeta aún no está disponible");
        }
    }

    private ShippingZone findZone(Long id) {
        return zoneRepository.findById(id)
                .filter(ShippingZone::isActive)
                .orElseThrow(() -> AppException.notFound("ZONE_NOT_FOUND", "Zona de delivery no encontrada"));
    }

    private Instant reservationDeadline() {
        return Instant.now().plus(Duration.ofMinutes(props.orders().reservationMinutes()));
    }

    private String generateUniqueCode() {
        String code;
        do {
            StringBuilder sb = new StringBuilder("EV-");
            for (int i = 0; i < 6; i++) {
                sb.append(CODE_CHARS.charAt(RANDOM.nextInt(CODE_CHARS.length())));
            }
            code = sb.toString();
        } while (orderRepository.existsByCode(code));
        return code;
    }

    private Order findByCodeAndPhone(String code, String phone) {
        return orderRepository.findByCodeAndCustomerPhone(code.trim().toUpperCase(), phone.trim())
                .orElseThrow(() -> AppException.notFound("ORDER_NOT_FOUND",
                        "No encontramos un pedido con ese código y celular"));
    }

    private Order findById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> AppException.notFound("ORDER_NOT_FOUND", "Pedido no encontrado"));
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }
}
