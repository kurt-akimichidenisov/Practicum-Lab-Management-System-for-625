package com.lab.management.dto;

import com.lab.management.entity.Equipment;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class EquipmentVO {

    private Long id;
    private String equipmentCode;
    private String equipmentName;
    private String categoryCode;
    private String categoryName;
    private String modelSpec;
    private Long roomId;
    private String roomName;
    private String status;
    private LocalDate purchaseDate;
    private BigDecimal unitPrice;
    private String remark;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public EquipmentVO() {
    }

    public EquipmentVO(Equipment equipment, String roomName, String categoryName) {
        this.id = equipment.getId();
        this.equipmentCode = equipment.getEquipmentCode();
        this.equipmentName = equipment.getEquipmentName();
        this.categoryCode = equipment.getCategoryCode();
        this.categoryName = categoryName;
        this.modelSpec = equipment.getModelSpec();
        this.roomId = equipment.getRoomId();
        this.roomName = roomName;
        this.status = equipment.getStatus();
        this.purchaseDate = equipment.getPurchaseDate();
        this.unitPrice = equipment.getUnitPrice();
        this.remark = equipment.getRemark();
        this.createdAt = equipment.getCreatedAt();
        this.updatedAt = equipment.getUpdatedAt();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getEquipmentCode() {
        return equipmentCode;
    }

    public void setEquipmentCode(String equipmentCode) {
        this.equipmentCode = equipmentCode;
    }

    public String getEquipmentName() {
        return equipmentName;
    }

    public void setEquipmentName(String equipmentName) {
        this.equipmentName = equipmentName;
    }

    public String getCategoryCode() {
        return categoryCode;
    }

    public void setCategoryCode(String categoryCode) {
        this.categoryCode = categoryCode;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }

    public String getModelSpec() {
        return modelSpec;
    }

    public void setModelSpec(String modelSpec) {
        this.modelSpec = modelSpec;
    }

    public Long getRoomId() {
        return roomId;
    }

    public void setRoomId(Long roomId) {
        this.roomId = roomId;
    }

    public String getRoomName() {
        return roomName;
    }

    public void setRoomName(String roomName) {
        this.roomName = roomName;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDate getPurchaseDate() {
        return purchaseDate;
    }

    public void setPurchaseDate(LocalDate purchaseDate) {
        this.purchaseDate = purchaseDate;
    }

    public BigDecimal getUnitPrice() {
        return unitPrice;
    }

    public void setUnitPrice(BigDecimal unitPrice) {
        this.unitPrice = unitPrice;
    }

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
