package com.lab.management.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public class ConsumableStockInRequest {

    @NotNull(message = "耗材不能为空")
    @JsonProperty("consumableId")
    @JsonAlias("consumable_id")
    private Long consumableId;

    @NotNull(message = "入库数量不能为空")
    @Min(value = 1, message = "入库数量必须在1到100000之间")
    @Max(value = 100000, message = "入库数量必须在1到100000之间")
    private Integer quantity;

    @DecimalMin(value = "0", inclusive = false, message = "入库单价必须大于0")
    @Digits(integer = 8, fraction = 2, message = "入库单价最多8位整数和2位小数")
    @JsonProperty("unitPrice")
    @JsonAlias("unit_price")
    private BigDecimal unitPrice;

    @Size(max = 300, message = "备注长度不能超过300")
    private String remark;

    public Long getConsumableId() {
        return consumableId;
    }

    public void setConsumableId(Long consumableId) {
        this.consumableId = consumableId;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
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
}
