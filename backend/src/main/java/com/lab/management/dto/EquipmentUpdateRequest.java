package com.lab.management.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public class EquipmentUpdateRequest {

    @NotBlank(message = "设备编号不能为空")
    @Size(max = 32, message = "设备编号长度不能超过32")
    @JsonProperty("equipment_code")
    @JsonAlias("equipmentCode")
    private String equipmentCode;

    @NotBlank(message = "设备名称不能为空")
    @Size(max = 100, message = "设备名称长度不能超过100")
    @JsonProperty("equipment_name")
    @JsonAlias("equipmentName")
    private String equipmentName;

    @NotBlank(message = "设备类别不能为空")
    @Size(max = 50, message = "设备类别编码长度不能超过50")
    @JsonProperty("category_code")
    @JsonAlias("categoryCode")
    private String categoryCode;

    @Size(max = 100, message = "规格型号长度不能超过100")
    @JsonProperty("model_spec")
    @JsonAlias("modelSpec")
    private String modelSpec;

    @NotNull(message = "所属实训室不能为空")
    @JsonProperty("room_id")
    @JsonAlias("roomId")
    private Long roomId;

    @DecimalMin(value = "0.00", message = "单价不能小于0")
    @Digits(integer = 8, fraction = 2, message = "单价格式不正确")
    @JsonProperty("unit_price")
    @JsonAlias("unitPrice")
    private BigDecimal unitPrice;

    @JsonProperty("purchase_date")
    @JsonAlias("purchaseDate")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate purchaseDate;

    @Size(max = 300, message = "备注长度不能超过300")
    private String remark;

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

    public BigDecimal getUnitPrice() {
        return unitPrice;
    }

    public void setUnitPrice(BigDecimal unitPrice) {
        this.unitPrice = unitPrice;
    }

    public LocalDate getPurchaseDate() {
        return purchaseDate;
    }

    public void setPurchaseDate(LocalDate purchaseDate) {
        this.purchaseDate = purchaseDate;
    }

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
    }
}
