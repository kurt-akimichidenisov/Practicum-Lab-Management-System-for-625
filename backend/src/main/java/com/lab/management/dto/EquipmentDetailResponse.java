package com.lab.management.dto;

public class EquipmentDetailResponse extends EquipmentVO {

    private CurrentBorrowResponse currentBorrow;

    public EquipmentDetailResponse() {
    }

    public EquipmentDetailResponse(EquipmentVO equipment, CurrentBorrowResponse currentBorrow) {
        super();
        this.setId(equipment.getId());
        this.setEquipmentCode(equipment.getEquipmentCode());
        this.setEquipmentName(equipment.getEquipmentName());
        this.setCategoryCode(equipment.getCategoryCode());
        this.setCategoryName(equipment.getCategoryName());
        this.setModelSpec(equipment.getModelSpec());
        this.setRoomId(equipment.getRoomId());
        this.setRoomName(equipment.getRoomName());
        this.setStatus(equipment.getStatus());
        this.setPurchaseDate(equipment.getPurchaseDate());
        this.setUnitPrice(equipment.getUnitPrice());
        this.setRemark(equipment.getRemark());
        this.setCreatedAt(equipment.getCreatedAt());
        this.setUpdatedAt(equipment.getUpdatedAt());
        this.currentBorrow = currentBorrow;
    }

    public CurrentBorrowResponse getCurrentBorrow() {
        return currentBorrow;
    }

    public void setCurrentBorrow(CurrentBorrowResponse currentBorrow) {
        this.currentBorrow = currentBorrow;
    }
}
