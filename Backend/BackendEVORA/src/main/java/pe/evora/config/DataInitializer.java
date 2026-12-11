package pe.evora.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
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
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Se ejecuta al arrancar (todo es idempotente: se puede repetir sin duplicar nada):
 * 1) crea el usuario ADMIN si no existe
 * 2) crea las categorias (Vestidos, Blusas, Bodies), zonas de delivery y ajustes iniciales
 * 3) borra las prendas/ingresos de EJEMPLO que dejo la version anterior (producción incluida)
 * 4) carga las 17 prendas reales ({@link RealCatalog}) que todavia no existan
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ShippingZoneRepository zoneRepository;
    private final ProductRepository productRepository;
    private final JdbcTemplate jdbc;
    private final StoreSettingsService settingsService;
    private final PasswordEncoder passwordEncoder;
    private final AppProperties props;

    @Override
    @Transactional
    public void run(String... args) {
        createAdminIfMissing();
        settingsService.settings(); // crea la fila de ajustes (envio gratis desde S/ 150)
        removeSampleData();
        ensureCategories();
        createZonesIfMissing();
        if (props.catalog().seedEnabled()) {
            loadRealCatalog();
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

    /**
     * Categorias de la tienda: Vestidos, Blusas y Bodies (sin "Mujer" ni "Hombre": todo es ropa de mujer).
     * Si la base de datos viene de la version de ejemplo (Mujer > Vestidos, Hombre, Zapatillas...),
     * se migra UNA vez: se aplanan Vestidos/Blusas y se ocultan las categorias vacias de ejemplo.
     * La marca de que ya se migro es que exista la categoria "bodies".
     */
    private void ensureCategories() {
        boolean migrate = categoryRepository.count() > 0 && !categoryRepository.existsBySlug(RealCatalog.BODIES);

        Category vestidos = categoryRepository.findBySlug(RealCatalog.VESTIDOS)
                .orElseGet(() -> category("Vestidos", RealCatalog.VESTIDOS, null, 1));
        Category blusas = categoryRepository.findBySlug(RealCatalog.BLUSAS)
                .orElseGet(() -> category("Blusas", RealCatalog.BLUSAS, null, 2));
        Category bodies = categoryRepository.findBySlug(RealCatalog.BODIES)
                .orElseGet(() -> category("Bodies", RealCatalog.BODIES, null, 3));

        if (migrate) {
            vestidos.setParent(null); vestidos.setSortOrder(1); vestidos.setActive(true);
            blusas.setParent(null); blusas.setSortOrder(2); blusas.setActive(true);
            for (String slug : List.of("mujer", "hombre", "polos-camisas", "pantalones-hombre",
                    "pantalones-mujer", "tops", "faldas", "zapatillas")) {
                categoryRepository.findBySlug(slug).ifPresent(c -> {
                    long used = jdbc.queryForObject("select count(*) from products where category_id = ?", Long.class, c.getId());
                    if (used == 0) {
                        c.setActive(false);
                    }
                });
            }
            log.info("Categorias migradas: ahora Vestidos, Blusas y Bodies");
        }

        // Foto de cada categoria para el inicio (solo si aun no tiene una)
        setImageIfMissing(vestidos, RealCatalog.photo(RealCatalog.ITEMS.get(0), 1));   // vestido verde floral
        setImageIfMissing(blusas, RealCatalog.photo(RealCatalog.ITEMS.get(4), 1));     // blusa rosa con volantes
        setImageIfMissing(bodies, RealCatalog.photo(RealCatalog.ITEMS.get(8), 1));     // body camisero blanco
    }

    private void setImageIfMissing(Category c, String url) {
        if (c.getImageUrl() == null || c.getImageUrl().isBlank()) {
            c.setImageUrl(url);
        }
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

    /**
     * Borra lo que dejo la version de ejemplo: las prendas cuya descripcion empieza con "Prenda de EJEMPLO"
     * y los dos ingresos de ejemplo. Una prenda de ejemplo que ya tenga pedidos NO se borra (se oculta).
     */
    private void removeSampleData() {
        String sample = "p.description like 'Prenda de EJEMPLO%'";
        int hidden = jdbc.update("update products p set active = false where " + sample
                + " and p.active = true and exists (select 1 from order_items oi where oi.product_id = p.id)");
        String deletable = "select p.id from products p where " + sample
                + " and not exists (select 1 from order_items oi where oi.product_id = p.id)";
        jdbc.update("delete from favorites where product_id in (" + deletable + ")");
        jdbc.update("delete from product_view_daily where product_id in (" + deletable + ")");
        jdbc.update("delete from product_media where product_id in (" + deletable + ")");
        int deleted = jdbc.update("delete from products where id in (" + deletable + ")");
        int drops = jdbc.update("""
                delete from drops d
                where ((d.title = 'Ingreso del viernes' and d.description = 'Vestidos de verano, blusas ligeras y zapatillas.')
                    or (d.title = 'Próximo ingreso' and d.description = 'Llegan más vestidos y casacas ligeras.'))
                  and not exists (select 1 from products p where p.drop_id = d.id)
                """);
        if (deleted + hidden + drops > 0) {
            log.info("Datos de ejemplo eliminados: {} prendas, {} ocultas (con pedidos), {} ingresos", deleted, hidden, drops);
        }
    }

    /** Crea las prendas reales que aun no existan (se identifican por su slug, que es fijo). */
    private void loadRealCatalog() {
        List<RealCatalog.Item> items = new ArrayList<>(RealCatalog.ITEMS);
        Collections.reverse(items); // la 01 se crea al final: queda como la mas nueva y sale primero
        int created = 0;
        for (RealCatalog.Item it : items) {
            String slug = Slugs.slugify(it.name());
            if (productRepository.existsBySlug(slug)) {
                continue;
            }
            Product p = new Product();
            p.setName(it.name());
            p.setSlug(slug);
            p.setDescription(it.description());
            p.setPrice(new BigDecimal(it.price()));
            p.setSize(it.size());
            p.setGarmentCondition(GarmentCondition.SELECTED);
            p.setStyle(it.style());
            p.setBrand(it.brand());
            for (int n = 1; n <= it.photos(); n++) {
                p.getMediaUrls().add(RealCatalog.photo(it, n));
            }
            p.setCategory(categoryRepository.findBySlug(it.category()).orElseThrow());
            p.setStatus(ProductStatus.AVAILABLE);
            productRepository.save(p);
            created++;
        }
        if (created > 0) {
            log.info("{} prendas reales cargadas (precios provisionales: corrígelos en el panel)", created);
        }
    }
}
