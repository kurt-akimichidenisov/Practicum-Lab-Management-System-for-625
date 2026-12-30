package com.lab.management.controller;

import com.lab.management.common.IpUtil;
import com.lab.management.common.PageResult;
import com.lab.management.common.Result;
import com.lab.management.dto.FixedAssetDetailResponse;
import com.lab.management.dto.FixedAssetRequest;
import com.lab.management.dto.FixedAssetStatisticsResponse;
import com.lab.management.dto.FixedAssetVO;
import com.lab.management.security.RequirePermission;
import com.lab.management.security.RequireRole;
import com.lab.management.service.FixedAssetService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/fixed-assets")
public class FixedAssetController {

    private final FixedAssetService fixedAssetService;

    public FixedAssetController(FixedAssetService fixedAssetService) {
        this.fixedAssetService = fixedAssetService;
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"asset"}, action = "view")
    @GetMapping
    public Result<PageResult<FixedAssetVO>> page(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String assetCategory,
            @RequestParam(required = false) String categoryCode,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer purchaseYear,
            @RequestParam(required = false) Long roomId,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer size,
            @RequestParam(required = false) String sortField,
            @RequestParam(required = false) String sortOrder) {
        String categoryFilter = StringUtils.hasText(assetCategory) ? assetCategory : categoryCode;
        return Result.ok(fixedAssetService.page(keyword, categoryFilter, department, purchaseYear, roomId,
                page, size, sortField, sortOrder));
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"asset"}, action = "view")
    @GetMapping("/statistics")
    public Result<FixedAssetStatisticsResponse> statistics() {
        return Result.ok(fixedAssetService.statistics());
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"asset"}, action = "view")
    @GetMapping("/{id}")
    public Result<FixedAssetDetailResponse> detail(@PathVariable Long id) {
        return Result.ok(fixedAssetService.detail(id));
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"asset"}, action = "add")
    @PostMapping
    public Result<FixedAssetVO> create(@Valid @RequestBody FixedAssetRequest request,
                                       HttpServletRequest httpRequest) {
        return Result.ok(fixedAssetService.create(request, IpUtil.getClientIp(httpRequest)));
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"asset"}, action = "edit")
    @PutMapping("/{id}")
    public Result<FixedAssetVO> update(@PathVariable Long id,
                                       @Valid @RequestBody FixedAssetRequest request,
                                       HttpServletRequest httpRequest) {
        return Result.ok(fixedAssetService.update(id, request, IpUtil.getClientIp(httpRequest)));
    }

    @RequireRole({"LAB_ADMIN"})
    @RequirePermission(menus = {"asset"}, action = "delete")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id, HttpServletRequest httpRequest) {
        fixedAssetService.delete(id, IpUtil.getClientIp(httpRequest));
        return Result.ok();
    }
}
