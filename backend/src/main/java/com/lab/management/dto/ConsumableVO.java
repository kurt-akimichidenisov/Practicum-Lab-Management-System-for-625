package com.lab.management.dto;

import com.lab.management.entity.Consumable;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ConsumableVO {

    private Long id;
    private String consumableCode;
    private String consumableName;
    private String specModel;
    private String unit;
    private BigDecimal refPrice;
    private Integer currentStock;
    private Integer minStockThreshold;
    private boolean lowStock;
    private String remark;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public ConsumableVO() {
    }

    public ConsumableVO(Consumable consumable) {
        this.id = consumable.getId();
        this.consumableCode = consumable.getConsumableCode();
        this.consumableName = consumable.getConsumableName();
        this.specModel = consumable.getSpecModel();
        this.unit = consumable.getUnit();
        this.refPrice = consumable.getRefPrice();
        this.currentStock = consumable.getCurrentStock();
        this.minStockThreshold = consumable.getMinStockThreshold();
        this.lowStock = consumable.getCurrentStock() != null
                && consumable.getMinStockThreshold() != null
                && consumable.getCurrentStock() < consumable.getMinStockThreshold();
        this.remark = consumable.getRemark();
        this.createdAt = consumable.getCreatedAt();
        this.updatedAt = consumable.getUpdatedAt();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getConsumableCode() {
        return consumableCode;
    }

    public void setConsumableCode(String consumableCode) {
        this.consumableCode = consumableCode;
    }

    public String getConsumableName() {
        return consumableName;
    }

    public void setConsumableName(String consumableName) {
        this.consumableName = consumableName;
    }

    public String getSpecModel() {
        return specModel;
    }

    public void setSpecModel(String specModel) {
        this.specModel = specModel;
    }

    public String getUnit() {
        return unit;
    }

    public void setUnit(String unit) {
        this.unit = unit;
    }

    public BigDecimal getRefPrice() {
        return refPrice;
    }

    public void setRefPrice(BigDecimal refPrice) {
        this.refPrice = refPrice;
    }

    public Integer getCurrentStock() {
        return currentStock;
    }

    public void setCurrentStock(Integer currentStock) {
        this.currentStock = currentStock;
    }

    public Integer getMinStockThreshold() {
        return minStockThreshold;
    }

    public void setMinStockThreshold(Integer minStockThreshold) {
        this.minStockThreshold = minStockThreshold;
    }

    public boolean isLowStock() {
        return lowStock;
    }

    public void setLowStock(boolean lowStock) {
        this.lowStock = lowStock;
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
