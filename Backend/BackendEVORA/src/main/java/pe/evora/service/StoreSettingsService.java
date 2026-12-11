package pe.evora.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.evora.config.AppProperties;
import pe.evora.dto.store.LiveRequest;
import pe.evora.dto.store.LiveResponse;
import pe.evora.dto.store.PaymentInfoResponse;
import pe.evora.dto.store.SettingsRequest;
import pe.evora.dto.store.StoreInfoResponse;
import pe.evora.mapper.ProductMapper;
import pe.evora.mapper.ShippingZoneMapper;
import pe.evora.model.StoreSettings;
import pe.evora.repository.ProductRepository;
import pe.evora.repository.ShippingZoneRepository;
import pe.evora.repository.StoreSettingsRepository;

import java.time.Instant;

/** Ajustes generales de la tienda + el modo "En vivo". */
@Service
@RequiredArgsConstructor
public class StoreSettingsService {

    private final StoreSettingsRepository settingsRepository;
    private final ShippingZoneRepository zoneRepository;
    private final ProductRepository productRepository;
    private final AppProperties props;

    /** Devuelve la unica fila de ajustes; si no existe la crea con los valores del properties. */
    @Transactional
    public StoreSettings settings() {
        return settingsRepository.findById(StoreSettings.SINGLETON_ID).orElseGet(() -> {
            StoreSettings s = new StoreSettings();
            s.setFreeShippingFrom(props.orders().defaultFreeShippingFrom());
            return settingsRepository.save(s);
        });
    }

    @Transactional
    public StoreInfoResponse info() {
        StoreSettings s = settings();
        var zones = zoneRepository.findAllByActiveTrueOrderBySortOrderAscNameAsc().stream()
                .map(ShippingZoneMapper::toResponse)
                .toList();
        return new StoreInfoResponse(
                s.getFreeShippingFrom(),
                props.orders().reservationMinutes(),
                zones,
                paymentInfo(),
                s.isLiveActive(), s.getLiveUrl(), s.getLiveTitle()
        );
    }

    public PaymentInfoResponse paymentInfo() {
        var p = props.payment();
        return new PaymentInfoResponse(
                p.yapeNumber(), p.plinNumber(), p.accountHolder(),
                p.bankName(), p.bankAccount(), p.bankCci(), p.cardEnabled());
    }

    /** Pagina "En vivo": estado del live y las prendas que se estan mostrando. */
    @Transactional
    public LiveResponse live() {
        StoreSettings s = settings();
        var products = s.isLiveActive()
                ? productRepository.findByInLiveTrueAndActiveTrueOrderByIdAsc().stream().map(ProductMapper::toCard).toList()
                : java.util.List.<pe.evora.dto.product.ProductCardResponse>of();
        return new LiveResponse(s.isLiveActive(), s.getLiveUrl(), s.getLiveTitle(), s.getLiveStartedAt(), products);
    }

    // ======================= ADMIN =======================

    @Transactional
    public StoreSettings updateSettings(SettingsRequest req) {
        StoreSettings s = settings();
        s.setFreeShippingFrom(req.freeShippingFrom());
        return s;
    }

    /** Prender/apagar el live. Al apagarlo, las prendas dejan de estar marcadas "en el live". */
    @Transactional
    public LiveResponse setLive(LiveRequest req) {
        StoreSettings s = settings();
        boolean turningOn = req.active() && !s.isLiveActive();
        s.setLiveActive(req.active());
        s.setLiveUrl(req.url());
        s.setLiveTitle(req.title());
        if (turningOn) {
            s.setLiveStartedAt(Instant.now());
        }
        if (!req.active()) {
            s.setLiveStartedAt(null);
            productRepository.clearLive();
        }
        return live();
    }
}
