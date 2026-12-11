package pe.evora.controller.admin;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import pe.evora.dto.store.LiveRequest;
import pe.evora.dto.store.LiveResponse;
import pe.evora.dto.store.SettingsRequest;
import pe.evora.dto.store.StoreInfoResponse;
import pe.evora.service.StoreSettingsService;

/** Ajustes de la tienda y el boton de "En vivo". */
@RestController
@RequestMapping("/api/admin/store")
@RequiredArgsConstructor
public class AdminStoreController {

    private final StoreSettingsService settingsService;

    @GetMapping("/settings")
    public StoreInfoResponse settings() {
        return settingsService.info();
    }

    @PutMapping("/settings")
    public StoreInfoResponse updateSettings(@Valid @RequestBody SettingsRequest req) {
        settingsService.updateSettings(req);
        return settingsService.info();
    }

    @GetMapping("/live")
    public LiveResponse live() {
        return settingsService.live();
    }

    @PutMapping("/live")
    public LiveResponse setLive(@Valid @RequestBody LiveRequest req) {
        return settingsService.setLive(req);
    }
}
