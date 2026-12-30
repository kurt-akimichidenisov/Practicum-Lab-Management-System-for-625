package com.lab.management.controller;

import com.lab.management.common.IpUtil;
import com.lab.management.common.PageResult;
import com.lab.management.common.Result;
import com.lab.management.dto.EquipmentCreateRequest;
import com.lab.management.dto.EquipmentDetailResponse;
import com.lab.management.dto.EquipmentStatusRequest;
import com.lab.management.dto.EquipmentUpdateRequest;
import com.lab.management.dto.EquipmentVO;
import com.lab.management.entity.Equipment;
import com.lab.management.entity.EquipmentStatusLog;
import com.lab.management.security.RequirePermission;
import com.lab.management.security.RequireRole;
import com.lab.management.service.EquipmentService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/equipments")
public class EquipmentController {

    private final EquipmentService equipmentService;

    public EquipmentController(EquipmentService equipmentService) {
        this.equipmentService = equipmentService;
    }

    @RequireRole({"LAB_ADMIN", "TEACHER"})
    @RequirePermission(menus = {"equipment"}, action = "view")
    @GetMapping
    public Result<PageResult<EquipmentVO>> page(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String categoryCode,
            @RequestParam(required = false) Long roomId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer size,
            @RequestParam(required = false) String sortField,
            @RequestParam(required = false) String sortOrder) {
        return Result.ok(equipmentService.page(keyword, categoryCode, roomId, status, page, size,
                sortField, sortOrder));
    }

    @RequireRole({"LAB_ADMIN", "TEACHER"})
    @RequirePermission(menus = {"borrow"}, action = "view")
    @GetMapping("/idle")
    public Result<PageResult<EquipmentVO>> idle(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long roomId,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer size) {
        return Result.ok(equipmentService.idle(keyword, roomId, page, size));
    }

    @RequireRole({"LAB_ADMIN", "TEACHER"})
    @RequirePermission(menus = {"equipment"}, action = "view")
    @GetMapping("/{id}")
    public Result<EquipmentDetailResponse> detail(@PathVariable Long id) {
        return Result.ok(equipmentService.detail(id));
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"equipment"}, action = "add")
    @PostMapping
    public Result<Equipment> create(@Valid @RequestBody EquipmentCreateRequest request,
                                    HttpServletRequest httpRequest) {
        return Result.ok(equipmentService.create(request, IpUtil.getClientIp(httpRequest)));
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"equipment"}, action = "edit")
    @PutMapping("/{id}")
    public Result<Equipment> update(@PathVariable Long id,
                                    @Valid @RequestBody EquipmentUpdateRequest request,
                                    HttpServletRequest httpRequest) {
        return Result.ok(equipmentService.update(id, request, IpUtil.getClientIp(httpRequest)));
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"equipment"}, action = "delete")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id, HttpServletRequest httpRequest) {
        equipmentService.delete(id, IpUtil.getClientIp(httpRequest));
        return Result.ok();
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"equipment"}, action = "edit")
    @PatchMapping("/{id}/status")
    public Result<Equipment> updateStatus(@PathVariable Long id,
                                          @Valid @RequestBody EquipmentStatusRequest request,
                                          HttpServletRequest httpRequest) {
        return Result.ok(equipmentService.updateStatus(id, request, IpUtil.getClientIp(httpRequest)));
    }

    @RequireRole({"LAB_ADMIN", "TEACHER"})
    @RequirePermission(menus = {"equipment"}, action = "view")
    @GetMapping("/{id}/status-logs")
    public Result<PageResult<EquipmentStatusLog>> statusLogs(
            @PathVariable Long id,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer size) {
        return Result.ok(equipmentService.statusLogs(id, page, size));
    }
}
