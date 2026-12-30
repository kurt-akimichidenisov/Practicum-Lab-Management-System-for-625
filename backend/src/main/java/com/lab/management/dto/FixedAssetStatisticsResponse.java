package com.lab.management.dto;

import java.math.BigDecimal;
import java.util.List;

public class FixedAssetStatisticsResponse {

    private List<CategoryStat> byCategory;
    private List<YearStat> byYear;
    private List<DepartmentStat> byDepartment;

    public FixedAssetStatisticsResponse() {
    }

    public FixedAssetStatisticsResponse(List<CategoryStat> byCategory, List<YearStat> byYear,
                                        List<DepartmentStat> byDepartment) {
        this.byCategory = byCategory;
        this.byYear = byYear;
        this.byDepartment = byDepartment;
    }

    public List<CategoryStat> getByCategory() {
        return byCategory;
    }

    public void setByCategory(List<CategoryStat> byCategory) {
        this.byCategory = byCategory;
    }

    public List<YearStat> getByYear() {
        return byYear;
    }

    public void setByYear(List<YearStat> byYear) {
        this.byYear = byYear;
    }

    public List<DepartmentStat> getByDepartment() {
        return byDepartment;
    }

    public void setByDepartment(List<DepartmentStat> byDepartment) {
        this.byDepartment = byDepartment;
    }

    public static class CategoryStat {

        private String categoryCode;
        private String categoryName;
        private long count;
        private BigDecimal originalValueTotal;

        public CategoryStat() {
        }

        public CategoryStat(String categoryCode, String categoryName, long count,
                            BigDecimal originalValueTotal) {
            this.categoryCode = categoryCode;
            this.categoryName = categoryName;
            this.count = count;
            this.originalValueTotal = originalValueTotal;
        }

        public String getCategoryCode() {
            return categoryCode;
        }

        public void setCategoryCode(String categoryCode) {
            this.categoryCode = categoryCode;
        }

        public String getCategoryName() {
            return categoryName;
        }

        public void setCategoryName(String categoryName) {
            this.categoryName = categoryName;
        }

        public long getCount() {
            return count;
        }

        public void setCount(long count) {
            this.count = count;
        }

        public BigDecimal getOriginalValueTotal() {
            return originalValueTotal;
        }

        public void setOriginalValueTotal(BigDecimal originalValueTotal) {
            this.originalValueTotal = originalValueTotal;
        }
    }

    public static class YearStat {

        private Integer purchaseYear;
        private long count;
        private BigDecimal originalValueTotal;

        public YearStat() {
        }

        public YearStat(Integer purchaseYear, long count, BigDecimal originalValueTotal) {
            this.purchaseYear = purchaseYear;
            this.count = count;
            this.originalValueTotal = originalValueTotal;
        }

        public Integer getPurchaseYear() {
            return purchaseYear;
        }

        public void setPurchaseYear(Integer purchaseYear) {
            this.purchaseYear = purchaseYear;
        }

        public long getCount() {
            return count;
        }

        public void setCount(long count) {
            this.count = count;
        }

        public BigDecimal getOriginalValueTotal() {
            return originalValueTotal;
        }

        public void setOriginalValueTotal(BigDecimal originalValueTotal) {
            this.originalValueTotal = originalValueTotal;
        }
    }

    public static class DepartmentStat {

        private String department;
        private long count;
        private BigDecimal originalValueTotal;

        public DepartmentStat() {
        }

        public DepartmentStat(String department, long count, BigDecimal originalValueTotal) {
            this.department = department;
            this.count = count;
            this.originalValueTotal = originalValueTotal;
        }

        public String getDepartment() {
            return department;
        }

        public void setDepartment(String department) {
            this.department = department;
        }

        public long getCount() {
            return count;
        }

        public void setCount(long count) {
            this.count = count;
        }

        public BigDecimal getOriginalValueTotal() {
            return originalValueTotal;
        }

        public void setOriginalValueTotal(BigDecimal originalValueTotal) {
            this.originalValueTotal = originalValueTotal;
        }
    }
}
