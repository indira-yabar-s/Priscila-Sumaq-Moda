package pe.evora.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pe.evora.dto.drop.DropOverviewResponse;
import pe.evora.service.DropService;

@RestController
@RequestMapping("/api/drops")
@RequiredArgsConstructor
public class DropController {

    private final DropService dropService;

    /** Ingreso actual con sus prendas + proximo ingreso. */
    @GetMapping("/overview")
    public DropOverviewResponse overview() {
        return dropService.overview();
    }
}
