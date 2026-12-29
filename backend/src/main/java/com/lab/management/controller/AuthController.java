package com.lab.management.controller;

import com.lab.management.common.BusinessException;
import com.lab.management.common.IpUtil;
import com.lab.management.common.Result;
import com.lab.management.dto.LoginRequest;
import com.lab.management.dto.LoginResponse;
import com.lab.management.dto.UserInfoResponse;
import com.lab.management.security.LoginUser;
import com.lab.management.security.PublicApi;
import com.lab.management.security.RequireRole;
import com.lab.management.security.UserContext;
import com.lab.management.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PublicApi
    @PostMapping("/login")
    public Result<LoginResponse> login(@Valid @RequestBody LoginRequest request,
                                       HttpServletRequest httpRequest) {
        return Result.ok(authService.login(request, IpUtil.getClientIp(httpRequest)));
    }

    @RequireRole({"SYS_ADMIN", "LAB_ADMIN", "TEACHER"})
    @PostMapping("/logout")
    public Result<Void> logout(HttpServletRequest httpRequest) {
        LoginUser current = requireLogin();
        authService.logout(current.getUserId(), IpUtil.getClientIp(httpRequest));
        return Result.ok();
    }

    @RequireRole({"SYS_ADMIN", "LAB_ADMIN", "TEACHER"})
    @GetMapping("/me")
    public Result<UserInfoResponse> me() {
        LoginUser current = requireLogin();
        return Result.ok(authService.getUserInfo(current.getUserId()));
    }

    private LoginUser requireLogin() {
        LoginUser current = UserContext.get();
        if (current == null) {
            throw new BusinessException(Result.CODE_UNAUTHORIZED, "未登录或登录已失效");
        }
        return current;
    }
}
