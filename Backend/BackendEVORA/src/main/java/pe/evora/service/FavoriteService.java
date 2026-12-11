package pe.evora.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.evora.dto.me.MeResponse;
import pe.evora.dto.product.ProductCardResponse;
import pe.evora.exception.AppException;
import pe.evora.mapper.ProductMapper;
import pe.evora.model.Favorite;
import pe.evora.model.Product;
import pe.evora.model.User;
import pe.evora.repository.FavoriteRepository;
import pe.evora.repository.ProductRepository;
import pe.evora.repository.UserRepository;

import java.util.List;

/** Cuenta del cliente: su perfil y sus favoritos. */
@Service
@RequiredArgsConstructor
public class FavoriteService {

    private final FavoriteRepository favoriteRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public MeResponse me(String email) {
        User u = findUser(email);
        return new MeResponse(u.getId(), u.getFullName(), u.getEmail(), u.getPhone(), u.getRole().name());
    }

    @Transactional(readOnly = true)
    public List<ProductCardResponse> list(String email) {
        User u = findUser(email);
        return favoriteRepository.findByUserIdOrderByCreatedAtDesc(u.getId()).stream()
                .map(Favorite::getProduct)
                .filter(Product::isActive)
                .map(ProductMapper::toCard)
                .toList();
    }

    /** Agregar es idempotente: si ya estaba, no pasa nada. */
    @Transactional
    public void add(String email, Long productId) {
        User u = findUser(email);
        if (favoriteRepository.existsByUserIdAndProductId(u.getId(), productId)) {
            return;
        }
        Product p = productRepository.findById(productId)
                .orElseThrow(() -> AppException.notFound("PRODUCT_NOT_FOUND", "Prenda no encontrada"));
        Favorite f = new Favorite();
        f.setUser(u);
        f.setProduct(p);
        favoriteRepository.save(f);
    }

    @Transactional
    public void remove(String email, Long productId) {
        User u = findUser(email);
        favoriteRepository.findByUserIdAndProductId(u.getId(), productId).ifPresent(favoriteRepository::delete);
    }

    private User findUser(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> AppException.unauthorized("USER_NOT_FOUND", "Inicia sesión de nuevo"));
    }
}
