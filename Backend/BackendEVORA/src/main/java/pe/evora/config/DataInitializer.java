package pe.evora.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import pe.evora.model.*;
import pe.evora.model.enums.GarmentCondition;
import pe.evora.model.enums.ProductStatus;
import pe.evora.model.enums.Role;
import pe.evora.repository.*;
import pe.evora.service.StoreSettingsService;
import pe.evora.util.Slugs;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.util.List;

/**
 * Se ejecuta al arrancar:
 * 1) crea el usuario ADMIN si no existe
 * 2) crea categorias, zonas de delivery y ajustes iniciales si la tabla esta vacia
 *    (despues se editan desde el panel)
 * 3) si app.seed.enabled=true y no hay prendas, crea prendas de EJEMPLO con fotos genericas
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ShippingZoneRepository zoneRepository;
    private final DropRepository dropRepository;
    private final ProductRepository productRepository;
    private final StoreSettingsService settingsService;
    private final PasswordEncoder passwordEncoder;
    private final AppProperties props;

    @Override
    @Transactional
    public void run(String... args) {
        createAdminIfMissing();
        settingsService.settings(); // crea la fila de ajustes (envio gratis desde S/ 150)
        createCategoriesIfMissing();
        createZonesIfMissing();
        if (props.seed().enabled() && productRepository.count() == 0) {
            createSampleProducts();
        }
    }

    private void createAdminIfMissing() {
        String email = props.admin().email().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            return;
        }
        User admin = new User();
        admin.setFullName(props.admin().fullName());
        admin.setEmail(email);
        admin.setPassword(passwordEncoder.encode(props.admin().password()));
        admin.setRole(Role.ADMIN);
        userRepository.save(admin);
        log.info("Usuario ADMIN creado: {}", email);
    }

    /** Mujer > (Vestidos, Blusas, Tops, Faldas, Pantalones), Hombre > (Polos y camisas, Pantalones), Zapatillas. */
    private void createCategoriesIfMissing() {
        if (categoryRepository.count() > 0) {
            return;
        }
        Category mujer = category("Mujer", "mujer", null, 1);
        category("Vestidos", "vestidos", mujer, 1);
        category("Blusas", "blusas", mujer, 2);
        category("Tops", "tops", mujer, 3);
        category("Faldas", "faldas", mujer, 4);
        category("Pantalones", "pantalones-mujer", mujer, 5);
        Category hombre = category("Hombre", "hombre", null, 2);
        category("Polos y camisas", "polos-camisas", hombre, 1);
        category("Pantalones", "pantalones-hombre", hombre, 2);
        category("Zapatillas", "zapatillas", null, 3);
        log.info("Categorias iniciales creadas");
    }

    private Category category(String name, String slug, Category parent, int order) {
        Category c = new Category();
        c.setName(name);
        c.setSlug(slug);
        c.setParent(parent);
        c.setSortOrder(order);
        return categoryRepository.save(c);
    }

    /** Precios de ejemplo: el admin los cambia en "Envíos". */
    private void createZonesIfMissing() {
        if (zoneRepository.count() > 0) {
            return;
        }
        zone("Lima Norte", "8.00", "Comas, Los Olivos, Independencia, SMP, Puente Piedra, Carabayllo", 1);
        zone("Lima Centro", "10.00", "Cercado, Breña, Jesús María, Lince, La Victoria, Rímac, San Miguel, Pueblo Libre", 2);
        zone("Lima Este", "12.00", "SJL, Ate, Santa Anita, El Agustino, La Molina, Chaclacayo", 3);
        zone("Lima Moderna", "12.00", "Miraflores, San Isidro, Surquillo, San Borja, Surco, Barranco, Magdalena", 4);
        zone("Lima Sur", "15.00", "Chorrillos, SJM, VMT, VES, Lurín", 5);
        zone("Callao", "12.00", "Callao, Bellavista, La Perla, Ventanilla", 6);
    }

    private void zone(String name, String price, String districts, int order) {
        ShippingZone z = new ShippingZone();
        z.setName(name);
        z.setPrice(new BigDecimal(price));
        z.setDistricts(districts);
        z.setSortOrder(order);
        zoneRepository.save(z);
    }

    /** Prendas de ejemplo con fotos genericas (las del frontend en /placeholders). */
    private void createSampleProducts() {
        Instant now = Instant.now();
        Drop current = drop("Ingreso del viernes", "Vestidos de verano, blusas ligeras y zapatillas.", now.minus(Duration.ofDays(2)));
        drop("Próximo ingreso", "Llegan más vestidos y casacas ligeras.", now.plus(Duration.ofDays(3)));

        record Sample(String name, String cat, String price, String size, GarmentCondition cond,
                      String brand, String image, ProductStatus status, boolean inDrop, Integer chest, Integer length) {}
        var N = GarmentCondition.NEW_WITH_TAGS;
        var S = GarmentCondition.NEW_WITHOUT_TAGS;
        var A = ProductStatus.AVAILABLE;
        List<Sample> samples = List.of(
                new Sample("Vestido floral de lino", "vestidos", "49.00", "M", N, "Old Navy", "vestido-1", A, true, 48, 110),
                new Sample("Vestido largo de verano", "vestidos", "59.00", "L", S, "H&M", "vestido-2", A, true, 52, 128),
                new Sample("Vestido camisero a rayas", "vestidos", "45.00", "S", N, "Gap", "vestido-3", ProductStatus.SOLD, true, null, null),
                new Sample("Blusa de gasa con lazo", "blusas", "29.00", "M", N, "Ann Taylor", "blusa-1", A, true, 50, 64),
                new Sample("Blusa ligera estampada", "blusas", "25.00", "XL", S, "Loft", "blusa-2", A, true, null, null),
                new Sample("Blusa blanca de algodón", "blusas", "27.00", "L", N, "J.Crew", "blusa-1", ProductStatus.SOLD, true, null, null),
                new Sample("Top de tiras acanalado", "tops", "19.00", "S", N, "Forever 21", "top-1", A, true, null, null),
                new Sample("Top corto oversize", "tops", "22.00", "M", S, "American Eagle", "top-2", A, false, null, null),
                new Sample("Falda midi plisada", "faldas", "35.00", "M", N, "Zara", "falda-1", A, false, null, 78),
                new Sample("Pantalón palazzo", "pantalones-mujer", "39.00", "30", N, "Banana Republic", "pantalon-m", A, false, null, 102),
                new Sample("Polo básico pima", "polos-camisas", "25.00", "L", N, "Gap", "polo-h", A, true, 54, 72),
                new Sample("Camisa de lino manga larga", "polos-camisas", "45.00", "M", S, "Tommy Hilfiger", "camisa-h", A, false, 56, 76),
                new Sample("Pantalón chino", "pantalones-hombre", "49.00", "32", N, "Dockers", "pantalon-h", A, true, null, 104),
                new Sample("Zapatillas urbanas blancas", "zapatillas", "89.00", "38", S, "Nike", "zapatilla-1", A, true, null, null),
                new Sample("Zapatillas running", "zapatillas", "95.00", "42", N, "Adidas", "zapatilla-2", ProductStatus.SOLD, true, null, null),
                new Sample("Vestido corto de punto", "vestidos", "42.00", "M", N, "Mango", "vestido-3", A, false, 46, 92)
        );
        int i = 0;
        for (Sample s : samples) {
            Product p = new Product();
            p.setName(s.name());
            p.setSlug(Slugs.uniqueSlug(s.name()));
            p.setDescription("Prenda de EJEMPLO con foto genérica. Edítala o desactívala desde el panel.");
            p.setPrice(new BigDecimal(s.price()));
            p.setSize(s.size());
            p.setGarmentCondition(s.cond());
            p.setBrand(s.brand());
            p.setChestCm(s.chest());
            p.setLengthCm(s.length());
            // 3 fotos de ejemplo por prenda (frente, otra vista, detalle) para probar el deslizamiento
            p.getMediaUrls().add("/placeholders/" + s.image() + ".svg");
            p.getMediaUrls().add("/placeholders/" + s.image() + "-2.svg");
            p.getMediaUrls().add("/placeholders/" + s.image() + "-3.svg");
            p.setCategory(categoryRepository.findBySlug(s.cat()).orElseThrow());
            p.setDrop(s.inDrop() ? current : null);
            p.setStatus(s.status());
            if (s.status() == ProductStatus.SOLD) {
                p.setSoldAt(now.minus(Duration.ofHours(5L + i)));
            }
            productRepository.save(p);
            i++;
        }
        log.info("{} prendas de ejemplo creadas (pon app.seed.enabled=false cuando cargues las reales)", samples.size());
    }

    private Drop drop(String title, String description, Instant releaseAt) {
        Drop d = new Drop();
        d.setTitle(title);
        d.setDescription(description);
        d.setReleaseAt(releaseAt);
        return dropRepository.save(d);
    }
}
