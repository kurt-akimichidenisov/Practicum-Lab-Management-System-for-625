package com.lab.management.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lab.management.common.Result;
import com.lab.management.entity.SysUser;
import com.lab.management.mapper.SysUserMapper;
import com.lab.management.service.AuthService;
import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.annotation.AnnotatedElementUtils;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import java.io.IOException;
import java.util.Objects;
import java.util.Set;

@Component
public class AuthInterceptor implements HandlerInterceptor {

    private final JwtUtil jwtUtil;
    private final SysUserMapper sysUserMapper;
    private final AuthService authService;
    private final ObjectMapper objectMapper;

    public AuthInterceptor(JwtUtil jwtUtil,
                           SysUserMapper sysUserMapper,
                           AuthService authService,
                           ObjectMapper objectMapper) {
        this.jwtUtil = jwtUtil;
        this.sysUserMapper = sysUserMapper;
        this.authService = authService;
        this.objectMapper = objectMapper;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler)
            throws Exception {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }
        String path = request.getRequestURI();
        String contextPath = request.getContextPath();
        if (StringUtils.hasText(contextPath) && path.startsWith(contextPath)) {
            path = path.substring(contextPath.length());
        }
        if ("POST".equalsIgnoreCase(request.getMethod()) && "/api/auth/login".equals(path)) {
            return true;
        }
        if ("GET".equalsIgnoreCase(request.getMethod()) && "/api/health".equals(path)) {
            return true;
        }

        String token = resolveToken(request);
        if (!StringUtils.hasText(token)) {
            return writeError(response, Result.CODE_UNAUTHORIZED, "未登录或登录已失效");
        }

        Long userId;
        Integer tokenVersion;
        try {
            Claims claims = jwtUtil.parseToken(token);
            userId = Long.valueOf(claims.getSubject());
            tokenVersion = claims.get("tokenVersion", Integer.class);
            if (tokenVersion == null) {
                throw new IllegalArgumentException("令牌缺少版本号");
            }
        } catch (Exception ex) {
            return writeError(response, Result.CODE_UNAUTHORIZED, "未登录或登录已失效");
        }

        SysUser user = sysUserMapper.selectById(userId);
        if (user == null
                || !Integer.valueOf(1).equals(user.getStatus())
                || !Objects.equals(tokenVersion, user.getTokenVersion())) {
            return writeError(response, Result.CODE_UNAUTHORIZED, "未登录或登录已失效");
        }

        Set<String> roles = authService.listRoleCodes(userId);
        if (!hasRequiredRole(handler, roles)) {
            return writeError(response, Result.CODE_FORBIDDEN, "无权限访问");
        }

        UserContext.set(new LoginUser(user.getId(), user.getUsername(), user.getRealName(), roles));
        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response,
                                Object handler, Exception ex) {
        UserContext.clear();
    }

    private String resolveToken(HttpServletRequest request) {
        String authorization = request.getHeader("Authorization");
        if (!StringUtils.hasText(authorization)) {
            return null;
        }
        String value = authorization.trim();
        if (value.regionMatches(true, 0, "Bearer ", 0, 7)) {
            return value.substring(7).trim();
        }
        return value;
    }

    private boolean hasRequiredRole(Object handler, Set<String> roles) {
        if (!(handler instanceof HandlerMethod handlerMethod)) {
            return true;
        }
        RequireRole requireRole = handlerMethod.getMethodAnnotation(RequireRole.class);
        if (requireRole == null) {
            requireRole = AnnotatedElementUtils.findMergedAnnotation(handlerMethod.getBeanType(), RequireRole.class);
        }
        if (requireRole == null || requireRole.value().length == 0) {
            return true;
        }
        for (String role : requireRole.value()) {
            if (roles.contains(role)) {
                return true;
            }
        }
        return false;
    }

    private boolean writeError(HttpServletResponse response, int code, String message) throws IOException {
        response.setStatus(code);
        response.setCharacterEncoding("UTF-8");
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write(objectMapper.writeValueAsString(Result.error(code, message)));
        return false;
    }
}
