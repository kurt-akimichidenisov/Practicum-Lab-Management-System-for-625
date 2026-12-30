package com.lab.management.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public class AssetInventoryCreateRequest {

    @NotNull(message = "资产不能为空")
    @JsonProperty("assetId")
    @JsonAlias("asset_id")
    private Long assetId;

    @NotNull(message = "盘点日期不能为空")
    @PastOrPresent(message = "盘点日期不能晚于今天")
    @JsonProperty("inventoryDate")
    @JsonAlias("inventory_date")
    private LocalDate inventoryDate;

    @NotBlank(message = "盘点结果不能为空")
    @Pattern(regexp = "正常|盘盈|盘亏|损毁", message = "盘点结果只能是正常、盘盈、盘亏、损毁")
    @JsonProperty("inventoryResult")
    @JsonAlias("inventory_result")
    private String inventoryResult;

    @Size(max = 300, message = "备注长度不能超过300")
    private String remark;

    public Long getAssetId() {
        return assetId;
    }

    public void setAssetId(Long assetId) {
        this.assetId = assetId;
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

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
    }
}
