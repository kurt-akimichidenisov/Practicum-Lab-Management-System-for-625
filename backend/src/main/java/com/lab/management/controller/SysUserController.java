package com.lab.management.controller;

import com.lab.management.common.BusinessException;
import com.lab.management.common.IpUtil;
import com.lab.management.common.Result;
import com.lab.management.dto.ChangePasswordRequest;
import com.lab.management.security.LoginUser;
import com.lab.management.security.RequireRole;
import com.lab.management.security.UserContext;
import com.lab.management.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/sys/users")
public class SysUserController {

    private final AuthService authService;

    public SysUserController(AuthService authService) {
        this.authService = authService;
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
