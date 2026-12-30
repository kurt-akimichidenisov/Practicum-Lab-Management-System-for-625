package com.lab.management.controller;

import com.lab.management.common.IpUtil;
import com.lab.management.common.PageResult;
import com.lab.management.common.Result;
import com.lab.management.dto.AssetInventoryCreateRequest;
import com.lab.management.dto.AssetInventoryVO;
import com.lab.management.security.RequirePermission;
import com.lab.management.security.RequireRole;
import com.lab.management.service.AssetInventoryService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/asset-inventories")
public class AssetInventoryController {

    private final AssetInventoryService assetInventoryService;

    public AssetInventoryController(AssetInventoryService assetInventoryService) {
        this.assetInventoryService = assetInventoryService;
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"asset"}, action = "view")
    @GetMapping
    public Result<PageResult<AssetInventoryVO>> page(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String inventoryResult,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer size) {
        return Result.ok(assetInventoryService.page(keyword, inventoryResult, startDate, endDate,
                page, size));
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"asset"}, action = "inventory")
    @PostMapping
    public Result<AssetInventoryVO> create(@Valid @RequestBody AssetInventoryCreateRequest request,
                                           HttpServletRequest httpRequest) {
        return Result.ok(assetInventoryService.create(request, IpUtil.getClientIp(httpRequest)));
    }
}
