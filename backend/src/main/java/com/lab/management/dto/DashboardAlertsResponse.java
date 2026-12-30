package com.lab.management.dto;

import java.util.List;

public class DashboardAlertsResponse {

    private List<OverdueBorrowAlert> overdueBorrows;
    private long overdueBorrowTotal;
    private List<LowStockAlert> lowStockItems;
    private long lowStockTotal;

    public List<OverdueBorrowAlert> getOverdueBorrows() {
        return overdueBorrows;
    }

    public void setOverdueBorrows(List<OverdueBorrowAlert> overdueBorrows) {
        this.overdueBorrows = overdueBorrows;
    }

    public long getOverdueBorrowTotal() {
        return overdueBorrowTotal;
    }

    public void setOverdueBorrowTotal(long overdueBorrowTotal) {
        this.overdueBorrowTotal = overdueBorrowTotal;
    }

    public List<LowStockAlert> getLowStockItems() {
        return lowStockItems;
    }

    public void setLowStockItems(List<LowStockAlert> lowStockItems) {
        this.lowStockItems = lowStockItems;
    }

    public long getLowStockTotal() {
        return lowStockTotal;
    }

    public void setLowStockTotal(long lowStockTotal) {
        this.lowStockTotal = lowStockTotal;
    }
}
