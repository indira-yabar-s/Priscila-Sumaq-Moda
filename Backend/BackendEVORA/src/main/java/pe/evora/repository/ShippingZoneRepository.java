package pe.evora.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.evora.model.ShippingZone;

import java.util.List;

public interface ShippingZoneRepository extends JpaRepository<ShippingZone, Long> {

    List<ShippingZone> findAllByActiveTrueOrderBySortOrderAscNameAsc();

    List<ShippingZone> findAllByOrderBySortOrderAscNameAsc();
}
