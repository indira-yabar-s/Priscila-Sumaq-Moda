package pe.evora.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import pe.evora.dto.me.MeResponse;
import pe.evora.dto.product.ProductCardResponse;
import pe.evora.service.FavoriteService;

import java.util.List;

/** Cuenta del cliente (requiere login). */
@RestController
@RequestMapping("/api/me")
@RequiredArgsConstructor
public class MeController {

    private final FavoriteService favoriteService;

    @GetMapping
    public MeResponse me(@AuthenticationPrincipal UserDetails user) {
        return favoriteService.me(user.getUsername());
    }

    @GetMapping("/favorites")
    public List<ProductCardResponse> favorites(@AuthenticationPrincipal UserDetails user) {
        return favoriteService.list(user.getUsername());
    }

    @PutMapping("/favorites/{productId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void addFavorite(@AuthenticationPrincipal UserDetails user, @PathVariable Long productId) {
        favoriteService.add(user.getUsername(), productId);
    }

    @DeleteMapping("/favorites/{productId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeFavorite(@AuthenticationPrincipal UserDetails user, @PathVariable Long productId) {
        favoriteService.remove(user.getUsername(), productId);
    }
}
