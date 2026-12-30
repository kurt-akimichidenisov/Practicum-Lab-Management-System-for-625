package com.lab.management.dto;

public class EquipmentItemResponse {

    private String equipmentCode;
    private String equipmentName;
    private String status;

    public EquipmentItemResponse() {
    }

    public EquipmentItemResponse(String equipmentCode, String equipmentName, String status) {
        this.equipmentCode = equipmentCode;
        this.equipmentName = equipmentName;
        this.status = status;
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

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
