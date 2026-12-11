package pe.evora.util;

import java.security.SecureRandom;
import java.text.Normalizer;
import java.util.Locale;

/** Convierte "Vestido Floral de Lino" en "vestido-floral-de-lino-k3m9". */
public final class Slugs {

    private static final String CHARS = "abcdefghjkmnpqrstuvwxyz23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private Slugs() {}

    public static String slugify(String text) {
        String noAccents = Normalizer.normalize(text, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");              // quita tildes: "Pantalón" -> "Pantalon"
        String slug = noAccents.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")          // todo lo que no sea letra/numero -> guion
                .replaceAll("(^-+|-+$)", "");           // sin guiones al inicio/fin
        if (slug.length() > 60) {
            slug = slug.substring(0, 60).replaceAll("-+$", "");
        }
        return slug.isEmpty() ? "prenda" : slug;
    }

    /** Slug + 4 caracteres al azar: como cada prenda es unica, puede haber dos "vestido-negro". */
    public static String uniqueSlug(String text) {
        StringBuilder sb = new StringBuilder(slugify(text)).append('-');
        for (int i = 0; i < 4; i++) {
            sb.append(CHARS.charAt(RANDOM.nextInt(CHARS.length())));
        }
        return sb.toString();
    }
}
