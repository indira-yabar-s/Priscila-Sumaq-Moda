package pe.evora.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.evora.model.StoreSettings;

public interface StoreSettingsRepository extends JpaRepository<StoreSettings, Long> {
}
