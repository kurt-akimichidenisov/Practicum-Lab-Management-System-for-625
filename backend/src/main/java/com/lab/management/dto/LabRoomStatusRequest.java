package com.lab.management.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class LabRoomStatusRequest {

    @NotBlank(message = "状态不能为空")
    @Pattern(regexp = "可用|维修|停用", message = "状态只能是可用、维修、停用")
    private String status;

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
