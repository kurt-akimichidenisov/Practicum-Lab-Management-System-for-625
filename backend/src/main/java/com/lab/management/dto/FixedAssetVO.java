package com.lab.management.dto;

import com.lab.management.entity.FixedAsset;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class FixedAssetVO {

    private Long id;
    private String assetCode;
    private String assetName;
    private String assetCategory;
    private String categoryName;
    private LocalDate purchaseDate;
    private Integer purchaseYear;
    private String department;
    private BigDecimal originalValue;
    private Integer usefulLifeYears;
    private Long roomId;
    private String roomName;
    private String remark;
    private Integer usedYears;
    private BigDecimal remainingValue;
    private String depreciationTip;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public FixedAssetVO() {
    }

    public FixedAssetVO(FixedAsset asset, String categoryName, String roomName,
                        Integer usedYears, BigDecimal remainingValue, String depreciationTip) {
        this.id = asset.getId();
        this.assetCode = asset.getAssetCode();
        this.assetName = asset.getAssetName();
        this.assetCategory = asset.getAssetCategory();
        this.categoryName = categoryName;
        this.purchaseDate = asset.getPurchaseDate();
        this.purchaseYear = asset.getPurchaseYear();
        this.department = asset.getDepartment();
        this.originalValue = asset.getOriginalValue();
        this.usefulLifeYears = asset.getUsefulLifeYears();
        this.roomId = asset.getRoomId();
        this.roomName = roomName;
        this.remark = asset.getRemark();
        this.usedYears = usedYears;
        this.remainingValue = remainingValue;
        this.depreciationTip = depreciationTip;
        this.createdAt = asset.getCreatedAt();
        this.updatedAt = asset.getUpdatedAt();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getAssetCode() {
        return assetCode;
    }

    public void setAssetCode(String assetCode) {
        this.assetCode = assetCode;
    }

    public String getAssetName() {
        return assetName;
    }

    public void setAssetName(String assetName) {
        this.assetName = assetName;
    }

    public String getAssetCategory() {
        return assetCategory;
    }

    public void setAssetCategory(String assetCategory) {
        this.assetCategory = assetCategory;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }

    public LocalDate getPurchaseDate() {
        return purchaseDate;
    }

    public void setPurchaseDate(LocalDate purchaseDate) {
        this.purchaseDate = purchaseDate;
    }

    public Integer getPurchaseYear() {
        return purchaseYear;
    }

    public void setPurchaseYear(Integer purchaseYear) {
        this.purchaseYear = purchaseYear;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public BigDecimal getOriginalValue() {
        return originalValue;
    }

    public void setOriginalValue(BigDecimal originalValue) {
        this.originalValue = originalValue;
    }

    public Integer getUsefulLifeYears() {
        return usefulLifeYears;
    }

    public void setUsefulLifeYears(Integer usefulLifeYears) {
        this.usefulLifeYears = usefulLifeYears;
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

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
    }

    public Integer getUsedYears() {
        return usedYears;
    }

    public void setUsedYears(Integer usedYears) {
        this.usedYears = usedYears;
    }

    public BigDecimal getRemainingValue() {
        return remainingValue;
    }

    public void setRemainingValue(BigDecimal remainingValue) {
        this.remainingValue = remainingValue;
    }

    public String getDepreciationTip() {
        return depreciationTip;
    }

    public void setDepreciationTip(String depreciationTip) {
        this.depreciationTip = depreciationTip;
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
