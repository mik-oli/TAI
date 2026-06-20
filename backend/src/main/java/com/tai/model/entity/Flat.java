package com.tai.model.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "flats", uniqueConstraints = {
        @UniqueConstraint(name = "uq_flat", columnNames = {"building_number", "flat_number"})
})
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class Flat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Size(max = 20)
    @Column(name = "building_number", nullable = false, length = 20)
    private String buildingNumber;

    @NotBlank
    @Size(max = 20)
    @Column(name = "flat_number", nullable = false, length = 20)
    private String flatNumber;

    @NotNull
    @DecimalMin(value = "0.01")
    @Digits(integer = 6, fraction = 2)
    @Column(name = "area_m2", nullable = false, precision = 8, scale = 2)
    private BigDecimal areaM2;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    private Owner owner;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Builder.Default
    @OneToMany(mappedBy = "flat", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private List<Meter> meters = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "flat", fetch = FetchType.LAZY)
    private List<Charge> charges = new ArrayList<>();

    @OneToMany(mappedBy = "flat", cascade = CascadeType.ALL)
    @Builder.Default
    private List<Payment> payments = new ArrayList<>();
}
