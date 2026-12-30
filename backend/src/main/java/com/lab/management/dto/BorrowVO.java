package com.lab.management.dto;

import com.lab.management.entity.Equipment;
import com.lab.management.entity.EquipmentBorrow;

import java.time.LocalDateTime;

public class BorrowVO {

    private Long id;
    private String borrowNo;
    private Long equipmentId;
    private String equipmentCode;
    private String equipmentName;
    private Long borrowerId;
    private String borrowerName;
    private Long handlerId;
    private String handlerName;
    private LocalDateTime borrowTime;
    private LocalDateTime dueTime;
    private LocalDateTime returnTime;
    private String borrowStatus;
    private String purpose;
    private String remark;
    private boolean overdue;

    public BorrowVO() {
    }

    public BorrowVO(EquipmentBorrow borrow, Equipment equipment, String borrowerName,
                    String handlerName, boolean overdue) {
        this.id = borrow.getId();
        this.borrowNo = borrow.getBorrowNo();
        this.equipmentId = borrow.getEquipmentId();
        this.equipmentCode = equipment == null ? null : equipment.getEquipmentCode();
        this.equipmentName = equipment == null ? null : equipment.getEquipmentName();
        this.borrowerId = borrow.getBorrowerId();
        this.borrowerName = borrowerName;
        this.handlerId = borrow.getHandlerId();
        this.handlerName = handlerName;
        this.borrowTime = borrow.getBorrowTime();
        this.dueTime = borrow.getDueTime();
        this.returnTime = borrow.getReturnTime();
        this.borrowStatus = borrow.getBorrowStatus();
        this.purpose = borrow.getPurpose();
        this.remark = borrow.getRemark();
        this.overdue = overdue;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getBorrowNo() {
        return borrowNo;
    }

    public void setBorrowNo(String borrowNo) {
        this.borrowNo = borrowNo;
    }

    public Long getEquipmentId() {
        return equipmentId;
    }

    public void setEquipmentId(Long equipmentId) {
        this.equipmentId = equipmentId;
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

    public Long getBorrowerId() {
        return borrowerId;
    }

    public void setBorrowerId(Long borrowerId) {
        this.borrowerId = borrowerId;
    }

    public String getBorrowerName() {
        return borrowerName;
    }

    public void setBorrowerName(String borrowerName) {
        this.borrowerName = borrowerName;
    }

    public Long getHandlerId() {
        return handlerId;
    }

    public void setHandlerId(Long handlerId) {
        this.handlerId = handlerId;
    }

    public String getHandlerName() {
        return handlerName;
    }

    public void setHandlerName(String handlerName) {
        this.handlerName = handlerName;
    }

    public LocalDateTime getBorrowTime() {
        return borrowTime;
    }

    public void setBorrowTime(LocalDateTime borrowTime) {
        this.borrowTime = borrowTime;
    }

    public LocalDateTime getDueTime() {
        return dueTime;
    }

    public void setDueTime(LocalDateTime dueTime) {
        this.dueTime = dueTime;
    }

    public LocalDateTime getReturnTime() {
        return returnTime;
    }

    public void setReturnTime(LocalDateTime returnTime) {
        this.returnTime = returnTime;
    }

    public String getBorrowStatus() {
        return borrowStatus;
    }

    public void setBorrowStatus(String borrowStatus) {
        this.borrowStatus = borrowStatus;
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

    public boolean isOverdue() {
        return overdue;
    }

    public void setOverdue(boolean overdue) {
        this.overdue = overdue;
    }
}
