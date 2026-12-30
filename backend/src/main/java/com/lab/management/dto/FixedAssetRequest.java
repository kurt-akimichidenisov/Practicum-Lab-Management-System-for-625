package com.lab.management.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public class FixedAssetRequest {

    @NotBlank(message = "资产编号不能为空")
    @Size(max = 32, message = "资产编号长度不能超过32")
    @JsonProperty("asset_code")
    @JsonAlias("assetCode")
    private String assetCode;

    @NotBlank(message = "资产名称不能为空")
    @Size(max = 100, message = "资产名称长度不能超过100")
    @JsonProperty("asset_name")
    @JsonAlias("assetName")
    private String assetName;

    @NotBlank(message = "资产类别不能为空")
    @Size(max = 50, message = "资产类别编码长度不能超过50")
    @JsonProperty("asset_category")
    @JsonAlias("assetCategory")
    private String assetCategory;

    @NotNull(message = "购置日期不能为空")
    @PastOrPresent(message = "购置日期不能晚于今天")
    @JsonProperty("purchase_date")
    @JsonAlias("purchaseDate")
    private LocalDate purchaseDate;

    @NotBlank(message = "使用部门不能为空")
    @Size(max = 64, message = "使用部门长度不能超过64")
    private String department;

    @NotNull(message = "原值不能为空")
    @DecimalMin(value = "0", inclusive = false, message = "原值必须大于0")
    @Digits(integer = 10, fraction = 2, message = "原值最多10位整数和2位小数")
    @JsonProperty("original_value")
    @JsonAlias("originalValue")
    private BigDecimal originalValue;

    @Min(value = 1, message = "预计使用年限必须大于0")
    @JsonProperty("useful_life_years")
    @JsonAlias("usefulLifeYears")
    private Integer usefulLifeYears;

    @JsonProperty("room_id")
    @JsonAlias("roomId")
    private Long roomId;

    @Size(max = 300, message = "备注长度不能超过300")
    private String remark;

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

    public LocalDate getPurchaseDate() {
        return purchaseDate;
    }

    public void setPurchaseDate(LocalDate purchaseDate) {
        this.purchaseDate = purchaseDate;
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

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
    }
}
