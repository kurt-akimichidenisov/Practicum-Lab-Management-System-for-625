package com.lab.management.mapper;

import com.lab.management.dto.DashboardSummaryResponse;
import com.lab.management.dto.LowStockAlert;
import com.lab.management.dto.OverdueBorrowAlert;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public interface DashboardMapper {

    @Select("SELECT COUNT(*) AS total,"
            + " COALESCE(SUM(CASE WHEN status = '可用' THEN 1 ELSE 0 END), 0) AS available,"
            + " COALESCE(SUM(CASE WHEN status = '维修' THEN 1 ELSE 0 END), 0) AS maintenance,"
            + " COALESCE(SUM(CASE WHEN status = '停用' THEN 1 ELSE 0 END), 0) AS disabled"
            + " FROM lab_room")
    DashboardSummaryResponse.RoomSummary roomSummary();

    @Select("SELECT COUNT(*) AS total,"
            + " COALESCE(SUM(CASE WHEN status = '在用' THEN 1 ELSE 0 END), 0) AS in_use,"
            + " COALESCE(SUM(CASE WHEN status = '闲置' THEN 1 ELSE 0 END), 0) AS idle,"
            + " COALESCE(SUM(CASE WHEN status = '维修' THEN 1 ELSE 0 END), 0) AS repair,"
            + " COALESCE(SUM(CASE WHEN status = '报废' THEN 1 ELSE 0 END), 0) AS scrapped"
            + " FROM equipment")
    DashboardSummaryResponse.EquipmentSummary equipmentSummary();

    @Select("SELECT COUNT(*) AS borrowing,"
            + " COALESCE(SUM(CASE WHEN due_time < #{now} THEN 1 ELSE 0 END), 0) AS overdue"
            + " FROM equipment_borrow"
            + " WHERE borrow_status = '借用中'")
    DashboardSummaryResponse.BorrowSummary borrowSummary(@Param("now") LocalDateTime now);

    @Select("SELECT COUNT(*) AS borrowing,"
            + " COALESCE(SUM(CASE WHEN due_time < #{now} THEN 1 ELSE 0 END), 0) AS overdue"
            + " FROM equipment_borrow"
            + " WHERE borrow_status = '借用中' AND borrower_id = #{borrowerId}")
    DashboardSummaryResponse.BorrowSummary borrowSummaryByBorrower(
            @Param("borrowerId") Long borrowerId, @Param("now") LocalDateTime now);

    @Select("SELECT COUNT(*) AS total,"
            + " COALESCE(SUM(original_value), 0) AS original_value_total"
            + " FROM fixed_asset")
    DashboardSummaryResponse.AssetSummary assetSummary();

    @Select("SELECT COUNT(*) AS total,"
            + " COALESCE(SUM(CASE WHEN current_stock < min_stock_threshold THEN 1 ELSE 0 END), 0)"
            + " AS low_stock"
            + " FROM consumable")
    DashboardSummaryResponse.ConsumableSummary consumableSummary();

    @Select("SELECT (SELECT COUNT(*) FROM sys_user) AS total_users,"
            + " (SELECT COUNT(*) FROM sys_user WHERE status = 1) AS enabled_users,"
            + " (SELECT COUNT(*) FROM sys_oper_log"
            + " WHERE oper_time >= #{start} AND oper_time < #{end}) AS today_oper_logs")
    DashboardSummaryResponse.SystemSummary systemSummary(
            @Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Select("SELECT COUNT(*) FROM equipment_borrow"
            + " WHERE borrow_status = '借用中' AND due_time < #{now}")
    long countOverdueBorrows(@Param("now") LocalDateTime now);

    @Select("SELECT COUNT(*) FROM equipment_borrow"
            + " WHERE borrow_status = '借用中' AND due_time < #{now}"
            + " AND borrower_id = #{borrowerId}")
    long countOverdueBorrowsByBorrower(@Param("borrowerId") Long borrowerId,
                                       @Param("now") LocalDateTime now);

    @Select("SELECT b.borrow_no, e.equipment_code, e.equipment_name,"
            + " u.real_name AS borrower_name, b.due_time,"
            + " DATEDIFF(#{today}, DATE(b.due_time)) AS overdue_days"
            + " FROM equipment_borrow b"
            + " JOIN equipment e ON e.id = b.equipment_id"
            + " JOIN sys_user u ON u.id = b.borrower_id"
            + " WHERE b.borrow_status = '借用中' AND b.due_time < #{now}"
            + " ORDER BY b.due_time ASC, b.id ASC"
            + " LIMIT 10")
    List<OverdueBorrowAlert> overdueBorrows(@Param("now") LocalDateTime now,
                                            @Param("today") LocalDate today);

    @Select("SELECT b.borrow_no, e.equipment_code, e.equipment_name,"
            + " u.real_name AS borrower_name, b.due_time,"
            + " DATEDIFF(#{today}, DATE(b.due_time)) AS overdue_days"
            + " FROM equipment_borrow b"
            + " JOIN equipment e ON e.id = b.equipment_id"
            + " JOIN sys_user u ON u.id = b.borrower_id"
            + " WHERE b.borrow_status = '借用中' AND b.due_time < #{now}"
            + " AND b.borrower_id = #{borrowerId}"
            + " ORDER BY b.due_time ASC, b.id ASC"
            + " LIMIT 10")
    List<OverdueBorrowAlert> overdueBorrowsByBorrower(
            @Param("borrowerId") Long borrowerId, @Param("now") LocalDateTime now,
            @Param("today") LocalDate today);

    @Select("SELECT COUNT(*) FROM consumable WHERE current_stock < min_stock_threshold")
    long countLowStockItems();

    @Select("SELECT consumable_code, consumable_name, current_stock, min_stock_threshold, unit"
            + " FROM consumable"
            + " WHERE current_stock < min_stock_threshold"
            + " ORDER BY (min_stock_threshold - current_stock) DESC, id ASC"
            + " LIMIT 10")
    List<LowStockAlert> lowStockItems();
}
