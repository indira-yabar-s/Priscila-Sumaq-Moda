package pe.evora.mapper;

import pe.evora.dto.order.OrderItemResponse;
import pe.evora.dto.order.OrderResponse;
import pe.evora.model.Order;
import pe.evora.model.OrderItem;
import pe.evora.model.Payment;

import java.util.List;

public final class OrderMapper {

    private OrderMapper() {}

    public static OrderResponse toResponse(Order o) {
        List<OrderItemResponse> items = o.getItems().stream().map(OrderMapper::toItemResponse).toList();
        Payment p = o.getPayment();
        return new OrderResponse(
                o.getId(), o.getCode(), o.getStatus(),
                o.getCustomerName(), o.getCustomerPhone(), o.getCustomerEmail(),
                o.getDeliveryType(), o.getZoneName(), o.getAddress(), o.getDistrict(), o.getReference(),
                o.getDepartment(), o.getProvince(), o.getAgency(), o.getRecipientDni(),
                items,
                o.getSubtotal(), o.getShippingCost(), o.getTotal(),
                p != null ? p.getMethod() : null,
                p != null ? p.getStatus() : null,
                p != null ? p.getOperationNumber() : null,
                p != null ? p.getProofUrl() : null,
                p != null ? p.getRejectionReason() : null,
                o.getExpiresAt(), o.getCreatedAt()
        );
    }

    private static OrderItemResponse toItemResponse(OrderItem i) {
        return new OrderItemResponse(
                i.getProduct().getId(), i.getProduct().getSlug(),
                i.getProductName(), i.getSize(), i.getImageUrl(), i.getPrice()
        );
    }
}
