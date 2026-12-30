package com.lab.management.controller;

import com.lab.management.common.IpUtil;
import com.lab.management.common.PageResult;
import com.lab.management.common.Result;
import com.lab.management.dto.LabRoomCreateRequest;
import com.lab.management.dto.LabRoomDetailResponse;
import com.lab.management.dto.LabRoomStatusRequest;
import com.lab.management.dto.LabRoomUpdateRequest;
import com.lab.management.entity.LabRoom;
import com.lab.management.security.RequirePermission;
import com.lab.management.security.RequireRole;
import com.lab.management.service.LabRoomService;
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
@RequestMapping("/api/lab-rooms")
public class LabRoomController {

    private final LabRoomService labRoomService;

    public LabRoomController(LabRoomService labRoomService) {
        this.labRoomService = labRoomService;
    }

    @RequireRole({"LAB_ADMIN", "TEACHER"})
    @RequirePermission(menus = {"room", "equipment", "asset"}, action = "view")
    @GetMapping
    public Result<PageResult<LabRoom>> page(
            @RequestParam(required = false) String roomName,
            @RequestParam(required = false) String floorNo,
            @RequestParam(required = false) Integer minCapacity,
            @RequestParam(required = false) String status,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer size,
            @RequestParam(required = false) String sortField,
            @RequestParam(required = false) String sortOrder) {
        return Result.ok(labRoomService.page(roomName, floorNo, minCapacity, status, page, size,
                sortField, sortOrder));
    }

    @RequireRole({"LAB_ADMIN", "TEACHER"})
    @RequirePermission(menus = {"room", "equipment", "asset"}, action = "view")
    @GetMapping("/{id}")
    public Result<LabRoomDetailResponse> detail(@PathVariable Long id) {
        return Result.ok(labRoomService.detail(id));
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"room"}, action = "add")
    @PostMapping
    public Result<LabRoom> create(@Valid @RequestBody LabRoomCreateRequest request,
                                  HttpServletRequest httpRequest) {
        return Result.ok(labRoomService.create(request, IpUtil.getClientIp(httpRequest)));
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"room"}, action = "edit")
    @PutMapping("/{id}")
    public Result<LabRoom> update(@PathVariable Long id,
                                  @Valid @RequestBody LabRoomUpdateRequest request,
                                  HttpServletRequest httpRequest) {
        return Result.ok(labRoomService.update(id, request, IpUtil.getClientIp(httpRequest)));
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"room"}, action = "edit")
    @PatchMapping("/{id}/status")
    public Result<LabRoom> updateStatus(@PathVariable Long id,
                                        @Valid @RequestBody LabRoomStatusRequest request,
                                        HttpServletRequest httpRequest) {
        return Result.ok(labRoomService.updateStatus(id, request.getStatus(),
                IpUtil.getClientIp(httpRequest)));
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"room"}, action = "delete")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id, HttpServletRequest httpRequest) {
        labRoomService.delete(id, IpUtil.getClientIp(httpRequest));
        return Result.ok();
    }
}
