package com.railflow.assetservice.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

import com.railflow.assetservice.enums.AssetOperationalStatus;

@Entity
@Table(name = "locomotive")
public class Locomotive {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String model;
    //precision=total number of digits allowed totally, scale= how many digits after decimal point
    //max value = 99999999.99
    @Column(name = "capacity_ton", nullable = false, precision = 10, scale = 2)
    private BigDecimal capacityTon;

    @Column(name = "serial_number", length = 50, unique = true, nullable = false)
    private String serialNumber;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AssetOperationalStatus status = AssetOperationalStatus.AVAILABLE; // AVAILABLE, ASSIGNED, SERVICEABLE,IN_TRANSIT,UNDER_MAINTENANCE, DECOMMISSIONED

    // ── Constructors ─────────────────────────────────────────────

    public Locomotive() {}

    // ── Getters & Setters ────────────────────────────────────────

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getModel() { return model; }
    public void setModel(String model) { this.model = model; }

    public BigDecimal getCapacityTon() { return capacityTon; }
    public void setCapacityTon(BigDecimal capacityTon) { this.capacityTon = capacityTon; }

    public String getSerialNumber() { return serialNumber; }
    public void setSerialNumber(String serialNumber) { this.serialNumber = serialNumber; }

    public AssetOperationalStatus getStatus() { return status; }
    public void setStatus(AssetOperationalStatus status) { this.status = status; }

    @Override
    public String toString() {
        return "Locomotive{id=" + id + ", serialNumber='" + serialNumber + "', model='" + model + "', status=" + status + "}";
    }
}
