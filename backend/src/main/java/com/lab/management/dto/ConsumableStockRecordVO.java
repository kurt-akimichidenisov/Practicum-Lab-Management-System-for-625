package com.lab.management.dto;

import com.lab.management.entity.Consumable;
import com.lab.management.entity.ConsumableStockRecord;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ConsumableStockRecordVO {

    private Long id;
    private String recordNo;
    private Long consumableId;
    private String consumableCode;
    private String consumableName;
    private String unit;
    private String recordType;
    private Integer quantity;
    private BigDecimal unitPrice;
    private BigDecimal totalAmount;
    private Long recipientId;
    private String recipientName;
    private Long operatorId;
    private String operatorName;
    private LocalDateTime recordTime;
    private String remark;

    public ConsumableStockRecordVO() {
    }

    public ConsumableStockRecordVO(ConsumableStockRecord record, Consumable consumable,
                                   String recipientName) {
        this.id = record.getId();
        this.recordNo = record.getRecordNo();
        this.consumableId = record.getConsumableId();
        this.consumableCode = consumable == null ? null : consumable.getConsumableCode();
        this.consumableName = consumable == null ? null : consumable.getConsumableName();
        this.unit = consumable == null ? null : consumable.getUnit();
        this.recordType = record.getRecordType();
        this.quantity = record.getQuantity();
        this.unitPrice = record.getUnitPrice();
        this.totalAmount = record.getTotalAmount();
        this.recipientId = record.getRecipientId();
        this.recipientName = recipientName;
        this.operatorId = record.getOperatorId();
        this.operatorName = record.getOperatorName();
        this.recordTime = record.getRecordTime();
        this.remark = record.getRemark();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getRecordNo() {
        return recordNo;
    }

    public void setRecordNo(String recordNo) {
        this.recordNo = recordNo;
    }

    public Long getConsumableId() {
        return consumableId;
    }

    public void setConsumableId(Long consumableId) {
        this.consumableId = consumableId;
    }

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

    public String getUnit() {
        return unit;
    }

    public void setUnit(String unit) {
        this.unit = unit;
    }

    public String getRecordType() {
        return recordType;
    }

    public void setRecordType(String recordType) {
        this.recordType = recordType;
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

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
    }

    public Long getRecipientId() {
        return recipientId;
    }

    public void setRecipientId(Long recipientId) {
        this.recipientId = recipientId;
    }

    public String getRecipientName() {
        return recipientName;
    }

    public void setRecipientName(String recipientName) {
        this.recipientName = recipientName;
    }

    public Long getOperatorId() {
        return operatorId;
    }

    public void setOperatorId(Long operatorId) {
        this.operatorId = operatorId;
    }

    public String getOperatorName() {
        return operatorName;
    }

    public void setOperatorName(String operatorName) {
        this.operatorName = operatorName;
    }

    public LocalDateTime getRecordTime() {
        return recordTime;
    }

    public void setRecordTime(LocalDateTime recordTime) {
        this.recordTime = recordTime;
    }

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
    }
}
