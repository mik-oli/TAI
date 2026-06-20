package com.tai.repository;

import com.tai.model.entity.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    List<AuditLog> findAllByTableNameAndRecordIdOrderByChangedAtDesc(String tableName, Long recordId);

    List<AuditLog> findAllByChangedByIdOrderByChangedAtDesc(Long userId);

    @Query("SELECT a FROM AuditLog a LEFT JOIN a.changedBy cb WHERE " +
           "(:tableName IS NULL OR a.tableName = :tableName) AND " +
           "(:changedById IS NULL OR cb.id = :changedById) AND " +
           "a.changedAt BETWEEN :from AND :to")
    Page<AuditLog> search(@Param("tableName") String tableName,
                           @Param("changedById") Long changedById,
                           @Param("from") LocalDateTime from,
                           @Param("to") LocalDateTime to,
                           Pageable pageable);
}
