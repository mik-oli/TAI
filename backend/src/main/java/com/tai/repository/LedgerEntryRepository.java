package com.tai.repository;

import com.tai.model.enums.LedgerEntryType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.tai.model.entity.LedgerEntry;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface LedgerEntryRepository extends JpaRepository<LedgerEntry, Long> {

    List<LedgerEntry> findAllByFlatIdOrderByOperationAtAsc(Long flatId);

    List<LedgerEntry> findAllByFlatIdAndEntryType(Long flatId, LedgerEntryType entryType);

    @Query("SELECT le FROM LedgerEntry le WHERE le.flat.id = :flatId " + "AND CAST(le.operationAt AS date) BETWEEN :from AND :to ORDER BY le.operationAt ASC")
    List<LedgerEntry> findByFlatIdAndPeriod(@Param("flatId") Long flatId, @Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query("SELECT le FROM LedgerEntry le WHERE le.flat.id = :flatId " + "ORDER BY le.operationAt DESC LIMIT 1")
    Optional<LedgerEntry> findLatestByFlatId(@Param("flatId") Long flatId);

    @Query("SELECT le FROM LedgerEntry le WHERE le.flat.id = :flatId " + "AND CAST(le.operationAt AS date) < :from ORDER BY le.operationAt DESC LIMIT 1")
    Optional<LedgerEntry> findLatestByFlatIdBeforeDate(@Param("flatId") Long flatId, @Param("from") LocalDate from);
}
