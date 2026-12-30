package com.lab.management.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lab.management.common.Result;
import com.lab.management.entity.SysUser;
import com.lab.management.mapper.SysUserMapper;
import com.lab.management.service.AuthService;
import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.annotation.AnnotatedElementUtils;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import java.io.IOException;
import java.lang.annotation.Annotation;
import java.util.Arrays;
import java.util.Objects;
import java.util.Set;

@Component
public class AuthInterceptor implements HandlerInterceptor {

    private static final Logger log = LoggerFactory.getLogger(AuthInterceptor.class);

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

        if (!(handler instanceof HandlerMethod handlerMethod)) {
            log.warn("接口未配置访问权限，path={}, method={}", path, request.getMethod());
            return writeError(response, Result.CODE_FORBIDDEN, "接口未配置访问权限");
        }

        if (findAnnotation(handlerMethod, PublicApi.class) != null) {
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

        RequireRole requireRole = findAnnotation(handlerMethod, RequireRole.class);
        if (requireRole == null || requireRole.value().length == 0) {
            log.warn("接口未配置访问权限，path={}, method={}", path, request.getMethod());
            return writeError(response, Result.CODE_FORBIDDEN, "接口未配置访问权限");
        }

        Set<String> roles = authService.listRoleCodes(userId);
        if (!hasAnyRole(requireRole, roles)) {
            return writeError(response, Result.CODE_FORBIDDEN, "无权限访问");
        }

        RequirePermission requirePermission = findAnnotation(handlerMethod, RequirePermission.class);
        if (requirePermission != null
                && !authService.hasPermission(userId, Arrays.asList(requirePermission.menus()),
                requirePermission.action())) {
            return writeError(response, Result.CODE_FORBIDDEN, "该权限已被关闭");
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

    private <A extends Annotation> A findAnnotation(HandlerMethod handlerMethod, Class<A> annotationType) {
        A annotation = AnnotatedElementUtils.findMergedAnnotation(handlerMethod.getMethod(), annotationType);
        if (annotation == null) {
            annotation = AnnotatedElementUtils.findMergedAnnotation(handlerMethod.getBeanType(), annotationType);
        }
        return annotation;
    }

    private boolean hasAnyRole(RequireRole requireRole, Set<String> roles) {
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
