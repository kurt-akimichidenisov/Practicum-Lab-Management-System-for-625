package com.lab.management.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class ConsumableStockOutRequest {

    @NotNull(message = "耗材不能为空")
    @JsonProperty("consumableId")
    @JsonAlias("consumable_id")
    private Long consumableId;

    @NotNull(message = "出库数量不能为空")
    @Min(value = 1, message = "出库数量必须在1到100000之间")
    @Max(value = 100000, message = "出库数量必须在1到100000之间")
    private Integer quantity;

    @Size(max = 50, message = "领用人账号长度不能超过50")
    @JsonProperty("recipientUsername")
    @JsonAlias("recipient_username")
    private String recipientUsername;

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

    public String getRecipientUsername() {
        return recipientUsername;
    }

    public void setRecipientUsername(String recipientUsername) {
        this.recipientUsername = recipientUsername;
    }

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
    }
}
