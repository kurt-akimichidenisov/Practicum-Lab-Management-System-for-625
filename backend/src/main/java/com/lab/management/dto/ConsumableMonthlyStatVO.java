package com.lab.management.dto;

import java.math.BigDecimal;

public class ConsumableMonthlyStatVO {

    private Integer month;
    private Long outboundQuantity;
    private BigDecimal outboundAmount;
    private BigDecimal inboundAmount;

    public ConsumableMonthlyStatVO() {
    }

    public ConsumableMonthlyStatVO(Integer month, Long outboundQuantity,
                                   BigDecimal outboundAmount, BigDecimal inboundAmount) {
        this.month = month;
        this.outboundQuantity = outboundQuantity;
        this.outboundAmount = outboundAmount;
        this.inboundAmount = inboundAmount;
    }

    public Integer getMonth() {
        return month;
    }

    public void setMonth(Integer month) {
        this.month = month;
    }

    public Long getOutboundQuantity() {
        return outboundQuantity;
    }

    public void setOutboundQuantity(Long outboundQuantity) {
        this.outboundQuantity = outboundQuantity;
    }

    public BigDecimal getOutboundAmount() {
        return outboundAmount;
    }

    public void setOutboundAmount(BigDecimal outboundAmount) {
        this.outboundAmount = outboundAmount;
    }

    public BigDecimal getInboundAmount() {
        return inboundAmount;
    }

    public void setInboundAmount(BigDecimal inboundAmount) {
        this.inboundAmount = inboundAmount;
    }
}
