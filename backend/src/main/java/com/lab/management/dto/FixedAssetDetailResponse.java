package com.lab.management.dto;

import java.util.List;

public class FixedAssetDetailResponse extends FixedAssetVO {

    private List<AssetInventoryVO> inventories;

    public FixedAssetDetailResponse() {
    }

    public FixedAssetDetailResponse(FixedAssetVO asset, List<AssetInventoryVO> inventories) {
        this.setId(asset.getId());
        this.setAssetCode(asset.getAssetCode());
        this.setAssetName(asset.getAssetName());
        this.setAssetCategory(asset.getAssetCategory());
        this.setCategoryName(asset.getCategoryName());
        this.setPurchaseDate(asset.getPurchaseDate());
        this.setPurchaseYear(asset.getPurchaseYear());
        this.setDepartment(asset.getDepartment());
        this.setOriginalValue(asset.getOriginalValue());
        this.setUsefulLifeYears(asset.getUsefulLifeYears());
        this.setRoomId(asset.getRoomId());
        this.setRoomName(asset.getRoomName());
        this.setRemark(asset.getRemark());
        this.setUsedYears(asset.getUsedYears());
        this.setRemainingValue(asset.getRemainingValue());
        this.setDepreciationTip(asset.getDepreciationTip());
        this.setCreatedAt(asset.getCreatedAt());
        this.setUpdatedAt(asset.getUpdatedAt());
        this.inventories = inventories;
    }

    public List<AssetInventoryVO> getInventories() {
        return inventories;
    }

    public void setInventories(List<AssetInventoryVO> inventories) {
        this.inventories = inventories;
    }
}
