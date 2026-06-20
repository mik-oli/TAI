package com.tai.model.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;
import com.tai.model.enums.MeterType;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "meters")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Meter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "flat_id", nullable = false)
    private Flat flat;

    @NotNull
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(nullable = false, columnDefinition = "meter_type_enum")
    private MeterType type;

    @Size(max = 50)
    @Column(name = "serial_number", unique = true, length = 50)
    private String serialNumber;

    @Builder.Default
    @OneToMany(mappedBy = "meter", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private List<MeterReading> readings = new ArrayList<>();
}

