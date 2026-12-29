package com.lab.management.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lab.management.common.BusinessException;
import com.lab.management.common.Result;
import com.lab.management.dto.ChangePasswordRequest;
import com.lab.management.dto.LoginRequest;
import com.lab.management.dto.LoginResponse;
import com.lab.management.dto.UserInfoResponse;
import com.lab.management.entity.SysOperLog;
import com.lab.management.entity.SysRole;
import com.lab.management.entity.SysUser;
import com.lab.management.entity.SysUserRole;
import com.lab.management.mapper.SysOperLogMapper;
import com.lab.management.mapper.SysRoleMapper;
import com.lab.management.mapper.SysUserMapper;
import com.lab.management.mapper.SysUserRoleMapper;
import com.lab.management.security.JwtUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);
    private static final String ROLE_SYS_ADMIN = "SYS_ADMIN";

    private final SysUserMapper sysUserMapper;
    private final SysRoleMapper sysRoleMapper;
    private final SysUserRoleMapper sysUserRoleMapper;
    private final SysOperLogMapper sysOperLogMapper;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final ObjectMapper objectMapper;

    public AuthService(SysUserMapper sysUserMapper,
                       SysRoleMapper sysRoleMapper,
                       SysUserRoleMapper sysUserRoleMapper,
                       SysOperLogMapper sysOperLogMapper,
                       BCryptPasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil,
                       ObjectMapper objectMapper) {
        this.sysUserMapper = sysUserMapper;
        this.sysRoleMapper = sysRoleMapper;
        this.sysUserRoleMapper = sysUserRoleMapper;
        this.sysOperLogMapper = sysOperLogMapper;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.objectMapper = objectMapper;
    }

    public LoginResponse login(LoginRequest request, String clientIp) {
        String username = request.getUsername().trim();
        SysUser user = sysUserMapper.selectOne(
                new LambdaQueryWrapper<SysUser>().eq(SysUser::getUsername, username));
        if (user == null || !passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            saveOperLog(null, truncate(username, 50), "登录", "登录",
                    "登录失败：账号或密码错误", clientIp, "失败");
            throw new BusinessException(Result.CODE_UNAUTHORIZED, "账号或密码错误");
        }
        if (!Integer.valueOf(1).equals(user.getStatus())) {
            saveOperLog(null, truncate(username, 50), "登录", "登录",
                    "登录失败：账号已停用", clientIp, "失败");
            throw new BusinessException(Result.CODE_UNAUTHORIZED, "账号已停用");
        }

        UserInfoResponse userInfo = buildUserInfo(user);
        String token = jwtUtil.generateToken(user.getId(), user.getUsername(), user.getTokenVersion());
        saveOperLog(user.getId(), truncate(user.getRealName(), 50), "登录", "登录",
                "用户登录成功", clientIp, "成功");
        return new LoginResponse(token, userInfo);
    }

    public void logout(Long userId, String clientIp) {
        SysUser user = sysUserMapper.selectById(userId);
        if (user == null) {
            throw new BusinessException(Result.CODE_UNAUTHORIZED, "未登录或登录已失效");
        }
        LambdaUpdateWrapper<SysUser> updateWrapper = new LambdaUpdateWrapper<SysUser>()
                .eq(SysUser::getId, userId)
                .setSql("token_version = token_version + 1");
        sysUserMapper.update(null, updateWrapper);
        saveOperLog(user.getId(), truncate(user.getRealName(), 50), "登录", "退出登录",
                "用户退出登录", clientIp, "成功");
    }

    public UserInfoResponse getUserInfo(Long userId) {
        SysUser user = sysUserMapper.selectById(userId);
        if (user == null) {
            throw new BusinessException(Result.CODE_UNAUTHORIZED, "未登录或登录已失效");
        }
        return buildUserInfo(user);
    }

    public void changePassword(Long targetUserId, Long currentUserId, Set<String> currentRoles,
                               ChangePasswordRequest request, String clientIp) {
        SysUser target = sysUserMapper.selectById(targetUserId);
        if (target == null) {
            throw new BusinessException(Result.CODE_NOT_FOUND, "用户不存在");
        }

        boolean self = targetUserId.equals(currentUserId);
        if (self) {
            if (!StringUtils.hasText(request.getOldPassword())) {
                throw new BusinessException(Result.CODE_BAD_REQUEST, "原密码不能为空");
            }
            if (!passwordEncoder.matches(request.getOldPassword(), target.getPasswordHash())) {
                throw new BusinessException(Result.CODE_BAD_REQUEST, "原密码错误");
            }
        } else if (currentRoles == null || !currentRoles.contains(ROLE_SYS_ADMIN)) {
            throw new BusinessException(Result.CODE_FORBIDDEN, "无权限操作");
        }

        LambdaUpdateWrapper<SysUser> updateWrapper = new LambdaUpdateWrapper<SysUser>()
                .eq(SysUser::getId, targetUserId)
                .set(SysUser::getPasswordHash, passwordEncoder.encode(request.getNewPassword()))
                .setSql("token_version = token_version + 1");
        sysUserMapper.update(null, updateWrapper);

        SysUser operator = sysUserMapper.selectById(currentUserId);
        String content = self
                ? "用户修改本人密码"
                : "系统管理员重置用户 " + target.getUsername() + " 的密码";
        saveOperLog(currentUserId, truncate(operator == null ? "" : operator.getRealName(), 50),
                "系统设置", "修改密码", content, clientIp, "成功");
    }

    public Set<String> listRoleCodes(Long userId) {
        Set<String> codes = new LinkedHashSet<>();
        for (SysRole role : listEnabledRoles(userId)) {
            codes.add(role.getRoleCode());
        }
        return codes;
    }

    private UserInfoResponse buildUserInfo(SysUser user) {
        List<SysRole> roles = listEnabledRoles(user.getId());
        List<String> roleCodes = new ArrayList<>();
        Set<String> menuSet = new LinkedHashSet<>();
        for (SysRole role : roles) {
            roleCodes.add(role.getRoleCode());
            extractMenus(role, menuSet);
        }
        return new UserInfoResponse(user.getId(), user.getUsername(), user.getRealName(),
                roleCodes, new ArrayList<>(menuSet));
    }

    private List<SysRole> listEnabledRoles(Long userId) {
        List<SysUserRole> links = sysUserRoleMapper.selectList(
                new LambdaQueryWrapper<SysUserRole>().eq(SysUserRole::getUserId, userId));
        if (links.isEmpty()) {
            return List.of();
        }
        List<Long> roleIds = links.stream()
                .map(SysUserRole::getRoleId)
                .filter(Objects::nonNull)
                .distinct()
                .toList();
        if (roleIds.isEmpty()) {
            return List.of();
        }
        return sysRoleMapper.selectList(new LambdaQueryWrapper<SysRole>()
                .in(SysRole::getId, roleIds)
                .eq(SysRole::getStatus, 1)
                .orderByAsc(SysRole::getId));
    }

    private void extractMenus(SysRole role, Set<String> menuSet) {
        if (!StringUtils.hasText(role.getPermissionScope())) {
            return;
        }
        try {
            JsonNode root = objectMapper.readTree(role.getPermissionScope());
            JsonNode menusNode = root.path("menus");
            if (menusNode.isArray()) {
                for (JsonNode item : menusNode) {
                    if (item.isTextual() && StringUtils.hasText(item.asText())) {
                        menuSet.add(item.asText());
                    }
                }
            }
        } catch (JsonProcessingException ex) {
            log.warn("角色权限配置不是合法 JSON，roleCode={}", role.getRoleCode());
        }
    }

    private void saveOperLog(Long operatorId, String operatorName, String moduleName, String operType,
                             String operContent, String clientIp, String operResult) {
        SysOperLog operLog = new SysOperLog();
        operLog.setOperatorId(operatorId);
        operLog.setOperatorName(operatorName == null ? "" : operatorName);
        operLog.setModuleName(moduleName);
        operLog.setOperType(operType);
        operLog.setOperContent(operContent);
        operLog.setRequestIp(clientIp);
        operLog.setOperResult(operResult);
        operLog.setOperTime(LocalDateTime.now());
        sysOperLogMapper.insert(operLog);
    }

    private String truncate(String value, int maxLength) {
        if (value == null) {
            return "";
        }
        return value.length() <= maxLength ? value : value.substring(0, maxLength);
    }
}
