package pe.evora.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pe.evora.dto.store.LiveResponse;
import pe.evora.dto.store.PaymentInfoResponse;
import pe.evora.dto.store.StoreInfoResponse;
import pe.evora.service.StoreSettingsService;

/** Informacion general de la tienda para el frontend. */
@RestController
@RequestMapping("/api/store")
@RequiredArgsConstructor
public class StoreController {

    private final StoreSettingsService settingsService;

    @GetMapping("/info")
    public StoreInfoResponse info() {
        return settingsService.info();
    }

    @GetMapping("/payment-info")
    public PaymentInfoResponse paymentInfo() {
        return settingsService.paymentInfo();
    }

    @GetMapping("/live")
    public LiveResponse live() {
        return settingsService.live();
    }
}
