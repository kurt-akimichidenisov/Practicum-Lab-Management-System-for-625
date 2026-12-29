package com.lab.management.controller;

import com.lab.management.common.PageResult;
import com.lab.management.common.Result;
import com.lab.management.entity.LabRoom;
import com.lab.management.security.RequireRole;
import com.lab.management.service.LabRoomService;
import org.springframework.web.bind.annotation.GetMapping;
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
    @GetMapping
    public Result<PageResult<LabRoom>> page(
            @RequestParam(required = false) String roomName,
            @RequestParam(required = false) String floorNo,
            @RequestParam(required = false) Integer minCapacity,
            @RequestParam(required = false) String status,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer size) {
        return Result.ok(labRoomService.page(roomName, floorNo, minCapacity, status, page, size));
    }
}
