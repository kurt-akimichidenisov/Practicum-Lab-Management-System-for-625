package com.lab.management.controller;

import com.lab.management.common.BusinessException;
import com.lab.management.common.IpUtil;
import com.lab.management.common.PageResult;
import com.lab.management.common.Result;
import com.lab.management.dto.ChangePasswordRequest;
import com.lab.management.dto.SysUserCreateRequest;
import com.lab.management.dto.SysUserStatusRequest;
import com.lab.management.dto.SysUserUpdateRequest;
import com.lab.management.dto.SysUserVO;
import com.lab.management.security.LoginUser;
import com.lab.management.security.RequirePermission;
import com.lab.management.security.RequireRole;
import com.lab.management.security.UserContext;
import com.lab.management.service.AuthService;
import com.lab.management.service.SysUserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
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
@RequestMapping("/api/sys/users")
public class SysUserController {

    private final AuthService authService;
    private final SysUserService sysUserService;

    public SysUserController(AuthService authService, SysUserService sysUserService) {
        this.authService = authService;
        this.sysUserService = sysUserService;
    }

    @RequireRole({"SYS_ADMIN"})
    @RequirePermission(menus = {"system"}, action = "view")
    @GetMapping
    public Result<PageResult<SysUserVO>> page(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String roleCode,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer size) {
        return Result.ok(sysUserService.page(keyword, roleCode, status, page, size));
    }

    @RequireRole({"SYS_ADMIN"})
    @RequirePermission(menus = {"system"}, action = "add")
    @PostMapping
    public Result<SysUserVO> create(@Valid @RequestBody SysUserCreateRequest request,
                                    HttpServletRequest httpRequest) {
        return Result.ok(sysUserService.create(request, IpUtil.getClientIp(httpRequest)));
    }

    @RequireRole({"SYS_ADMIN"})
    @RequirePermission(menus = {"system"}, action = "edit")
    @PutMapping("/{id}")
    public Result<SysUserVO> update(@PathVariable Long id,
                                    @Valid @RequestBody SysUserUpdateRequest request,
                                    HttpServletRequest httpRequest) {
        return Result.ok(sysUserService.update(id, request, IpUtil.getClientIp(httpRequest)));
    }

    @RequireRole({"SYS_ADMIN"})
    @RequirePermission(menus = {"system"}, action = "edit")
    @PatchMapping("/{id}/status")
    public Result<SysUserVO> updateStatus(@PathVariable Long id,
                                          @Valid @RequestBody SysUserStatusRequest request,
                                          HttpServletRequest httpRequest) {
        return Result.ok(sysUserService.updateStatus(id, request,
                IpUtil.getClientIp(httpRequest)));
    }

    @RequireRole({"SYS_ADMIN", "LAB_ADMIN", "TEACHER"})
    @PutMapping("/{id}/password")
    public Result<Void> changePassword(@PathVariable Long id,
                                       @Valid @RequestBody ChangePasswordRequest request,
                                       HttpServletRequest httpRequest) {
        LoginUser current = UserContext.get();
        if (current == null) {
            throw new BusinessException(Result.CODE_UNAUTHORIZED, "未登录或登录已失效");
        }
        authService.changePassword(id, current.getUserId(), current.getRoles(), request,
                IpUtil.getClientIp(httpRequest));
        return Result.ok();
    }
}
