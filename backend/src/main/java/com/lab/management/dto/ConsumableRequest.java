package com.lab.management.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public class ConsumableRequest {

    @NotBlank(message = "耗材编号不能为空")
    @Size(max = 32, message = "耗材编号长度不能超过32")
    @JsonProperty("consumable_code")
    @JsonAlias("consumableCode")
    private String consumableCode;

    @NotBlank(message = "耗材名称不能为空")
    @Size(max = 100, message = "耗材名称长度不能超过100")
    @JsonProperty("consumable_name")
    @JsonAlias("consumableName")
    private String consumableName;

    @Size(max = 100, message = "规格型号长度不能超过100")
    @JsonProperty("spec_model")
    @JsonAlias("specModel")
    private String specModel;

    @NotBlank(message = "计量单位不能为空")
    @Size(max = 20, message = "计量单位长度不能超过20")
    private String unit;

    @NotNull(message = "参考单价不能为空")
    @DecimalMin(value = "0", inclusive = false, message = "参考单价必须大于0")
    @Digits(integer = 8, fraction = 2, message = "参考单价最多8位整数和2位小数")
    @JsonProperty("ref_price")
    @JsonAlias("refPrice")
    private BigDecimal refPrice;

    @Min(value = 0, message = "预警下限不能小于0")
    @JsonProperty("min_stock_threshold")
    @JsonAlias("minStockThreshold")
    private Integer minStockThreshold;

    @Size(max = 300, message = "备注长度不能超过300")
    private String remark;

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

    public Integer getMinStockThreshold() {
        return minStockThreshold;
    }

    public void setMinStockThreshold(Integer minStockThreshold) {
        this.minStockThreshold = minStockThreshold;
    }

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
    }
}
