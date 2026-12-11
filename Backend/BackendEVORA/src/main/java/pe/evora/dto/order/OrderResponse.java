package pe.evora.dto.order;

import pe.evora.model.enums.DeliveryType;
import pe.evora.model.enums.OrderStatus;
import pe.evora.model.enums.PaymentMethod;
import pe.evora.model.enums.PaymentStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderResponse(
        Long id,
        String code,
        OrderStatus status,
        String customerName,
        String customerPhone,
        String customerEmail,
        DeliveryType deliveryType,
        String zoneName,
        String address,
        String district,
        String reference,
        String department,
        String province,
        String agency,
        String recipientDni,
        List<OrderItemResponse> items,
        BigDecimal subtotal,
        BigDecimal shippingCost,
        BigDecimal total,
        PaymentMethod paymentMethod,
        PaymentStatus paymentStatus,
        String operationNumber,
        String proofUrl,
        String rejectionReason,
        Instant expiresAt,
        Instant createdAt
) {}
