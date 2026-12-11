package pe.evora.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.evora.dto.auth.AuthResponse;
import pe.evora.dto.auth.LoginRequest;
import pe.evora.dto.auth.RegisterRequest;
import pe.evora.exception.AppException;
import pe.evora.model.User;
import pe.evora.model.enums.Role;
import pe.evora.repository.UserRepository;
import pe.evora.security.JwtService;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw AppException.conflict("EMAIL_TAKEN", "Ya existe una cuenta con ese correo");
        }
        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(req.password())); // nunca guardamos la clave real
        user.setPhone(req.phone());
        user.setRole(Role.CUSTOMER); // nadie puede registrarse como ADMIN
        userRepository.save(user);
        return toAuthResponse(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmailIgnoreCase(req.email().trim())
                .filter(u -> passwordEncoder.matches(req.password(), u.getPassword()))
                // Mismo mensaje si el correo no existe o la clave esta mal (no damos pistas)
                .orElseThrow(() -> AppException.unauthorized("INVALID_CREDENTIALS", "Correo o contraseña incorrectos"));
        return toAuthResponse(user);
    }

    private AuthResponse toAuthResponse(User user) {
        String token = jwtService.generateToken(user.getEmail(), user.getRole().name());
        return new AuthResponse(token, user.getEmail(), user.getFullName(), user.getRole().name());
    }
}
