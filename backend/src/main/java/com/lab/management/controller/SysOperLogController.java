package com.lab.management.controller;

import com.lab.management.common.PageResult;
import com.lab.management.common.Result;
import com.lab.management.entity.SysOperLog;
import com.lab.management.security.RequirePermission;
import com.lab.management.security.RequireRole;
import com.lab.management.service.OperLogService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/sys/oper-logs")
public class SysOperLogController {

    private final OperLogService operLogService;

    public SysOperLogController(OperLogService operLogService) {
        this.operLogService = operLogService;
    }

    @RequireRole({"SYS_ADMIN"})
    @RequirePermission(menus = {"system"}, action = "audit")
    @GetMapping
    public Result<PageResult<SysOperLog>> page(
            @RequestParam(required = false) String moduleName,
            @RequestParam(required = false) String operatorName,
            @RequestParam(required = false) String operType,
            @RequestParam(required = false) String startTime,
            @RequestParam(required = false) String endTime,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer size) {
        return Result.ok(operLogService.page(moduleName, operatorName, operType,
                startTime, endTime, page, size));
    }
}
