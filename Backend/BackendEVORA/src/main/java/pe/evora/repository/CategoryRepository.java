package pe.evora.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.evora.model.Category;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    List<Category> findAllByActiveTrueOrderBySortOrderAscNameAsc();

    List<Category> findAllByOrderBySortOrderAscNameAsc();

    Optional<Category> findBySlugAndActiveTrue(String slug);

    Optional<Category> findBySlug(String slug);

    boolean existsBySlug(String slug);
}
