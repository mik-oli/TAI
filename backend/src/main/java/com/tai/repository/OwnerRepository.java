package com.tai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.tai.model.entity.Owner;

import java.util.List;
import java.util.Optional;

@Repository
public interface OwnerRepository extends JpaRepository<Owner, Long> {

    Optional<Owner> findByPayerCode(String payerCode);

    boolean existsByPayerCode(String payerCode);

    @Query("SELECT o FROM Owner o WHERE LOWER(o.lastName) LIKE LOWER(CONCAT('%', :name, '%')) " + "OR LOWER(o.firstName) LIKE LOWER(CONCAT('%', :name, '%'))")
    List<Owner> searchByName(@Param("name") String name);
}
