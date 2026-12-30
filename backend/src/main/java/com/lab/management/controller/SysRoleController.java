package com.lab.management.controller;

import com.lab.management.common.IpUtil;
import com.lab.management.common.Result;
import com.lab.management.dto.RolePermissionUpdateRequest;
import com.lab.management.dto.SysRolePermissionVO;
import com.lab.management.security.RequirePermission;
import com.lab.management.security.RequireRole;
import com.lab.management.service.SysRoleService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/sys/roles")
public class SysRoleController {

    private final SysRoleService sysRoleService;

    public SysRoleController(SysRoleService sysRoleService) {
        this.sysRoleService = sysRoleService;
    }

    @RequireRole({"SYS_ADMIN"})
    @RequirePermission(menus = {"system"}, action = "view")
    @GetMapping
    public Result<List<SysRolePermissionVO>> list() {
        return Result.ok(sysRoleService.listRoles());
    }

    @RequireRole({"SYS_ADMIN"})
    @RequirePermission(menus = {"system"}, action = "edit")
    @PutMapping("/{id}/permissions")
    public Result<SysRolePermissionVO> updatePermissions(
            @PathVariable Long id,
            @Valid @RequestBody RolePermissionUpdateRequest request,
            HttpServletRequest httpRequest) {
        return Result.ok(sysRoleService.updatePermissions(id, request,
                IpUtil.getClientIp(httpRequest)));
    }
}
