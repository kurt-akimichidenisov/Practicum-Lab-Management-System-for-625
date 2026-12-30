package com.lab.management.dto;

import com.lab.management.entity.AssetInventory;
import com.lab.management.entity.FixedAsset;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class AssetInventoryVO {

    private Long id;
    private String inventoryNo;
    private Long assetId;
    private String assetCode;
    private String assetName;
    private LocalDate inventoryDate;
    private String inventoryResult;
    private Long inspectorId;
    private String inspectorName;
    private String remark;
    private LocalDateTime createdAt;

    public AssetInventoryVO() {
    }

    public AssetInventoryVO(AssetInventory inventory, FixedAsset asset) {
        this.id = inventory.getId();
        this.inventoryNo = inventory.getInventoryNo();
        this.assetId = inventory.getAssetId();
        this.assetCode = asset == null ? null : asset.getAssetCode();
        this.assetName = asset == null ? null : asset.getAssetName();
        this.inventoryDate = inventory.getInventoryDate();
        this.inventoryResult = inventory.getInventoryResult();
        this.inspectorId = inventory.getInspectorId();
        this.inspectorName = inventory.getInspectorName();
        this.remark = inventory.getRemark();
        this.createdAt = inventory.getCreatedAt();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getInventoryNo() {
        return inventoryNo;
    }

    public void setInventoryNo(String inventoryNo) {
        this.inventoryNo = inventoryNo;
    }

    public Long getAssetId() {
        return assetId;
    }

    public void setAssetId(Long assetId) {
        this.assetId = assetId;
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

    public LocalDate getInventoryDate() {
        return inventoryDate;
    }

    public void setInventoryDate(LocalDate inventoryDate) {
        this.inventoryDate = inventoryDate;
    }

    public String getInventoryResult() {
        return inventoryResult;
    }

    public void setInventoryResult(String inventoryResult) {
        this.inventoryResult = inventoryResult;
    }

    public Long getInspectorId() {
        return inspectorId;
    }

    public void setInspectorId(Long inspectorId) {
        this.inspectorId = inspectorId;
    }

    public String getInspectorName() {
        return inspectorName;
    }

    public void setInspectorName(String inspectorName) {
        this.inspectorName = inspectorName;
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
}
