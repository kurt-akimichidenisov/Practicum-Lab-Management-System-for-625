package com.lab.management.controller;

import com.lab.management.common.IpUtil;
import com.lab.management.common.PageResult;
import com.lab.management.common.Result;
import com.lab.management.dto.ConsumableMonthlyStatVO;
import com.lab.management.dto.ConsumableRequest;
import com.lab.management.dto.ConsumableStockInRequest;
import com.lab.management.dto.ConsumableStockOutRequest;
import com.lab.management.dto.ConsumableStockRecordVO;
import com.lab.management.dto.ConsumableVO;
import com.lab.management.security.RequirePermission;
import com.lab.management.security.RequireRole;
import com.lab.management.service.ConsumableService;
import com.lab.management.service.ConsumableStockRecordService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/consumables")
public class ConsumableController {

    private final ConsumableService consumableService;
    private final ConsumableStockRecordService consumableStockRecordService;

    public ConsumableController(ConsumableService consumableService,
                                ConsumableStockRecordService consumableStockRecordService) {
        this.consumableService = consumableService;
        this.consumableStockRecordService = consumableStockRecordService;
    }

    @RequireRole({"LAB_ADMIN", "TEACHER"})
    @RequirePermission(menus = {"consumable"}, action = "view")
    @GetMapping
    public Result<PageResult<ConsumableVO>> page(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Boolean lowStock,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer size,
            @RequestParam(required = false) String sortField,
            @RequestParam(required = false) String sortOrder) {
        return Result.ok(consumableService.page(keyword, lowStock, page, size, sortField, sortOrder));
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"consumable"}, action = "add")
    @PostMapping
    public Result<ConsumableVO> create(@Valid @RequestBody ConsumableRequest request,
                                       HttpServletRequest httpRequest) {
        return Result.ok(consumableService.create(request, IpUtil.getClientIp(httpRequest)));
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"consumable"}, action = "stock")
    @PostMapping("/stock-in")
    public Result<ConsumableStockRecordVO> stockIn(@Valid @RequestBody ConsumableStockInRequest request,
                                                   HttpServletRequest httpRequest) {
        return Result.ok(consumableService.stockIn(request, IpUtil.getClientIp(httpRequest)));
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"consumable"}, action = "stock")
    @PostMapping("/stock-out")
    public Result<ConsumableStockRecordVO> stockOut(@Valid @RequestBody ConsumableStockOutRequest request,
                                                    HttpServletRequest httpRequest) {
        return Result.ok(consumableService.stockOut(request, IpUtil.getClientIp(httpRequest)));
    }

    @RequireRole({"LAB_ADMIN", "TEACHER"})
    @RequirePermission(menus = {"consumable"}, action = "view")
    @GetMapping("/stock-records")
    public Result<PageResult<ConsumableStockRecordVO>> stockRecords(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String type,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer size) {
        return Result.ok(consumableStockRecordService.page(keyword, type, startDate, endDate,
                page, size));
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"consumable"}, action = "view")
    @GetMapping("/monthly-stats")
    public Result<List<ConsumableMonthlyStatVO>> monthlyStats(
            @RequestParam(required = false) Integer year) {
        return Result.ok(consumableStockRecordService.monthlyStats(year));
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"consumable"}, action = "edit")
    @PutMapping("/{id}")
    public Result<ConsumableVO> update(@PathVariable Long id,
                                       @Valid @RequestBody ConsumableRequest request,
                                       HttpServletRequest httpRequest) {
        return Result.ok(consumableService.update(id, request, IpUtil.getClientIp(httpRequest)));
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"consumable"}, action = "delete")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id, HttpServletRequest httpRequest) {
        consumableService.delete(id, IpUtil.getClientIp(httpRequest));
        return Result.ok();
    }
}
