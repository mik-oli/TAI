package com.tai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.tai.model.entity.Flat;
import java.util.List;
import java.util.Optional;

@Repository
public interface FlatRepository extends JpaRepository<Flat, Long> {

    boolean existsByBuildingNumberAndFlatNumber(String buildingNumber, String flatNumber);

    Optional<Flat> findByBuildingNumberAndFlatNumber(String buildingNumber, String flatNumber);

    List<Flat> findAllByOwnerId(Long ownerId);

    @Query("SELECT f FROM Flat f JOIN FETCH f.owner WHERE f.id = :id")
    Optional<Flat> findByIdWithOwner(@Param("id") Long id);

    @Query("SELECT SUM(f.areaM2) FROM Flat f")
    java.math.BigDecimal sumTotalArea();
}
