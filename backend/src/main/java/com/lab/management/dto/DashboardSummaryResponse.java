package com.lab.management.dto;

import java.math.BigDecimal;

public class DashboardSummaryResponse {

    private RoomSummary room;
    private EquipmentSummary equipment;
    private BorrowSummary borrow;
    private AssetSummary asset;
    private ConsumableSummary consumable;
    private SystemSummary system;

    public RoomSummary getRoom() {
        return room;
    }

    public void setRoom(RoomSummary room) {
        this.room = room;
    }

    public EquipmentSummary getEquipment() {
        return equipment;
    }

    public void setEquipment(EquipmentSummary equipment) {
        this.equipment = equipment;
    }

    public BorrowSummary getBorrow() {
        return borrow;
    }

    public void setBorrow(BorrowSummary borrow) {
        this.borrow = borrow;
    }

    public AssetSummary getAsset() {
        return asset;
    }

    public void setAsset(AssetSummary asset) {
        this.asset = asset;
    }

    public ConsumableSummary getConsumable() {
        return consumable;
    }

    public void setConsumable(ConsumableSummary consumable) {
        this.consumable = consumable;
    }

    public SystemSummary getSystem() {
        return system;
    }

    public void setSystem(SystemSummary system) {
        this.system = system;
    }

    public static class RoomSummary {

        private long total;
        private long available;
        private long maintenance;
        private long disabled;

        public long getTotal() {
            return total;
        }

        public void setTotal(long total) {
            this.total = total;
        }

        public long getAvailable() {
            return available;
        }

        public void setAvailable(long available) {
            this.available = available;
        }

        public long getMaintenance() {
            return maintenance;
        }

        public void setMaintenance(long maintenance) {
            this.maintenance = maintenance;
        }

        public long getDisabled() {
            return disabled;
        }

        public void setDisabled(long disabled) {
            this.disabled = disabled;
        }
    }

    public static class EquipmentSummary {

        private long total;
        private long inUse;
        private long idle;
        private long repair;
        private long scrapped;

        public long getTotal() {
            return total;
        }

        public void setTotal(long total) {
            this.total = total;
        }

        public long getInUse() {
            return inUse;
        }

        public void setInUse(long inUse) {
            this.inUse = inUse;
        }

        public long getIdle() {
            return idle;
        }

        public void setIdle(long idle) {
            this.idle = idle;
        }

        public long getRepair() {
            return repair;
        }

        public void setRepair(long repair) {
            this.repair = repair;
        }

        public long getScrapped() {
            return scrapped;
        }

        public void setScrapped(long scrapped) {
            this.scrapped = scrapped;
        }
    }

    public static class BorrowSummary {

        private long borrowing;
        private long overdue;

        public long getBorrowing() {
            return borrowing;
        }

        public void setBorrowing(long borrowing) {
            this.borrowing = borrowing;
        }

        public long getOverdue() {
            return overdue;
        }

        public void setOverdue(long overdue) {
            this.overdue = overdue;
        }
    }

    public static class AssetSummary {

        private long total;
        private BigDecimal originalValueTotal;
        private long depreciationDue;

        public long getTotal() {
            return total;
        }

        public void setTotal(long total) {
            this.total = total;
        }

        public BigDecimal getOriginalValueTotal() {
            return originalValueTotal;
        }

        public void setOriginalValueTotal(BigDecimal originalValueTotal) {
            this.originalValueTotal = originalValueTotal;
        }

        public long getDepreciationDue() {
            return depreciationDue;
        }

        public void setDepreciationDue(long depreciationDue) {
            this.depreciationDue = depreciationDue;
        }
    }

    public static class ConsumableSummary {

        private long total;
        private long lowStock;

        public long getTotal() {
            return total;
        }

        public void setTotal(long total) {
            this.total = total;
        }

        public long getLowStock() {
            return lowStock;
        }

        public void setLowStock(long lowStock) {
            this.lowStock = lowStock;
        }
    }

    public static class SystemSummary {

        private long totalUsers;
        private long enabledUsers;
        private long todayOperLogs;

        public long getTotalUsers() {
            return totalUsers;
        }

        public void setTotalUsers(long totalUsers) {
            this.totalUsers = totalUsers;
        }

        public long getEnabledUsers() {
            return enabledUsers;
        }

        public void setEnabledUsers(long enabledUsers) {
            this.enabledUsers = enabledUsers;
        }

        public long getTodayOperLogs() {
            return todayOperLogs;
        }

        public void setTodayOperLogs(long todayOperLogs) {
            this.todayOperLogs = todayOperLogs;
        }
    }
}
