package com.lab.management.controller;

import com.lab.management.common.BusinessException;
import com.lab.management.common.IpUtil;
import com.lab.management.common.Result;
import com.lab.management.dto.SysDictCreateRequest;
import com.lab.management.dto.SysDictUpdateRequest;
import com.lab.management.entity.SysDict;
import com.lab.management.security.LoginUser;
import com.lab.management.security.RequirePermission;
import com.lab.management.security.RequireRole;
import com.lab.management.security.UserContext;
import com.lab.management.service.SysDictService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/sys/dicts")
public class SysDictController {

    private final SysDictService sysDictService;

    public SysDictController(SysDictService sysDictService) {
        this.sysDictService = sysDictService;
    }

    @RequireRole({"SYS_ADMIN", "LAB_ADMIN", "TEACHER"})
    @GetMapping
    public Result<List<SysDict>> list(@RequestParam(required = false) String dictType,
                                      @RequestParam(required = false) Integer status) {
        LoginUser current = UserContext.get();
        if (current == null) {
            throw new BusinessException(Result.CODE_UNAUTHORIZED, "未登录或登录已失效");
        }
        boolean canViewAll = current.hasRole("SYS_ADMIN");
        return Result.ok(sysDictService.list(dictType, status, canViewAll));
    }

    @RequireRole({"SYS_ADMIN"})
    @RequirePermission(menus = {"system"}, action = "add")
    @PostMapping
    public Result<SysDict> create(@Valid @RequestBody SysDictCreateRequest request,
                                  HttpServletRequest httpRequest) {
        return Result.ok(sysDictService.create(request, IpUtil.getClientIp(httpRequest)));
    }

    @RequireRole({"SYS_ADMIN"})
    @RequirePermission(menus = {"system"}, action = "edit")
    @PutMapping("/{id}")
    public Result<SysDict> update(@PathVariable Long id,
                                  @Valid @RequestBody SysDictUpdateRequest request,
                                  HttpServletRequest httpRequest) {
        return Result.ok(sysDictService.update(id, request, IpUtil.getClientIp(httpRequest)));
    }
}
