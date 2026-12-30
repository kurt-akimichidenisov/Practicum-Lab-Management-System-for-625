package com.lab.management.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public class BorrowCreateRequest {

    @NotNull(message = "设备不能为空")
    @JsonProperty("equipmentId")
    @JsonAlias("equipment_id")
    private Long equipmentId;

    @NotNull(message = "应还时间不能为空")
    @Future(message = "应还时间必须晚于当前时间")
    @JsonProperty("dueTime")
    @JsonAlias("due_time")
    private LocalDateTime dueTime;

    @Size(max = 200, message = "借用用途长度不能超过200")
    private String purpose;

    @Size(max = 300, message = "备注长度不能超过300")
    private String remark;

    @JsonProperty("borrowerUsername")
    @JsonAlias("borrower_username")
    private String borrowerUsername;

    public Long getEquipmentId() {
        return equipmentId;
    }

    public void setEquipmentId(Long equipmentId) {
        this.equipmentId = equipmentId;
    }

    public LocalDateTime getDueTime() {
        return dueTime;
    }

    public void setDueTime(LocalDateTime dueTime) {
        this.dueTime = dueTime;
    }

    public String getPurpose() {
        return purpose;
    }

    public void setPurpose(String purpose) {
        this.purpose = purpose;
    }

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
    }

    public String getBorrowerUsername() {
        return borrowerUsername;
    }

    public void setBorrowerUsername(String borrowerUsername) {
        this.borrowerUsername = borrowerUsername;
    }
}
