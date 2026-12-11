package pe.evora.util;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

/** Crea un Pageable seguro: page empieza en 1 y size se limita entre 1 y 50. */
public final class Pages {

    private Pages() {}

    public static Pageable of(int page, int size, Sort sort) {
        int safePage = Math.max(page, 1) - 1;        // Spring cuenta desde 0
        int safeSize = Math.min(Math.max(size, 1), 50);
        return PageRequest.of(safePage, safeSize, sort);
    }

    public static Pageable newestFirst(int page, int size) {
        return of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
    }
}
