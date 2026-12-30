package com.lab.management.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class EquipmentStatusRequest {

    @NotBlank(message = "状态不能为空")
    @Pattern(regexp = "在用|闲置|维修|报废", message = "状态只能是在用、闲置、维修、报废")
    private String status;

    @NotBlank(message = "变更原因不能为空")
    @Size(max = 300, message = "变更原因长度不能超过300")
    @JsonProperty("change_reason")
    @JsonAlias("changeReason")
    private String changeReason;

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getChangeReason() {
        return changeReason;
    }

    public void setChangeReason(String changeReason) {
        this.changeReason = changeReason;
    }
}
