package com.lab.management.controller;

import com.lab.management.common.Result;
import com.lab.management.dto.DashboardAlertsResponse;
import com.lab.management.dto.DashboardSummaryResponse;
import com.lab.management.security.RequirePermission;
import com.lab.management.security.RequireRole;
import com.lab.management.service.DashboardService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @RequireRole({"SYS_ADMIN", "LAB_ADMIN", "TEACHER"})
    @RequirePermission(menus = {"dashboard"}, action = "view")
    @GetMapping("/summary")
    public Result<DashboardSummaryResponse> summary() {
        return Result.ok(dashboardService.summary());
    }

    @RequireRole({"SYS_ADMIN", "LAB_ADMIN", "TEACHER"})
    @RequirePermission(menus = {"dashboard"}, action = "view")
    @GetMapping("/alerts")
    public Result<DashboardAlertsResponse> alerts() {
        return Result.ok(dashboardService.alerts());
    }
}
