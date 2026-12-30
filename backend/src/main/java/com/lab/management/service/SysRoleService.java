package com.lab.management.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lab.management.common.BusinessException;
import com.lab.management.common.Result;
import com.lab.management.dto.RolePermissionUpdateRequest;
import com.lab.management.dto.SysRolePermissionVO;
import com.lab.management.entity.SysRole;
import com.lab.management.mapper.SysRoleMapper;
import com.lab.management.security.LoginUser;
import com.lab.management.security.RolePermissionLimit;
import com.lab.management.security.UserContext;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class SysRoleService {

    private static final Logger log = LoggerFactory.getLogger(SysRoleService.class);
    private static final String MODULE_NAME = "系统设置";

    private final SysRoleMapper sysRoleMapper;
    private final ObjectMapper objectMapper;
    private final OperLogService operLogService;

    public SysRoleService(SysRoleMapper sysRoleMapper, ObjectMapper objectMapper,
                          OperLogService operLogService) {
        this.sysRoleMapper = sysRoleMapper;
        this.objectMapper = objectMapper;
        this.operLogService = operLogService;
    }

    public List<SysRolePermissionVO> listRoles() {
        List<SysRole> roles = sysRoleMapper.selectList(new LambdaQueryWrapper<SysRole>()
                .orderByAsc(SysRole::getId));
        return roles.stream().map(this::toVO).toList();
    }

    @Transactional
    public SysRolePermissionVO updatePermissions(Long id, RolePermissionUpdateRequest request,
                                                 String clientIp) {
        LoginUser current = requireCurrentUser();
        SysRole role = sysRoleMapper.selectById(id);
        if (role == null) {
            throw new BusinessException(Result.CODE_NOT_FOUND, "角色不存在");
        }

        List<String> maxMenus = RolePermissionLimit.menus(role.getRoleCode());
        List<String> maxActions = RolePermissionLimit.actions(role.getRoleCode());
        Set<String> requestedMenus = request.getMenus() == null
                ? new LinkedHashSet<>()
                : new LinkedHashSet<>(request.getMenus());
        Set<String> requestedActions = request.getActions() == null
                ? new LinkedHashSet<>()
                : new LinkedHashSet<>(request.getActions());

        if (!maxMenus.containsAll(requestedMenus) || !maxActions.containsAll(requestedActions)) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "超出该角色的权限范围");
        }
        if (!requestedMenus.contains(RolePermissionLimit.MENU_DASHBOARD)
                || !requestedActions.contains(RolePermissionLimit.ACTION_VIEW)) {
            throw new BusinessException(Result.CODE_BAD_REQUEST,
                    "必须保留 dashboard 菜单和 view 操作");
        }
        if (RolePermissionLimit.ROLE_SYS_ADMIN.equals(role.getRoleCode())
                && (!requestedMenus.contains(RolePermissionLimit.MENU_SYSTEM)
                || !requestedActions.contains(RolePermissionLimit.ACTION_EDIT))) {
            throw new BusinessException(Result.CODE_CONFLICT,
                    "不能关闭系统管理员的系统设置权限");
        }

        List<String> orderedMenus = maxMenus.stream().filter(requestedMenus::contains).toList();
        List<String> orderedActions = maxActions.stream()
                .filter(requestedActions::contains)
                .toList();
        String permissionScope = writePermissionScope(orderedMenus, orderedActions);

        sysRoleMapper.update(null, new LambdaUpdateWrapper<SysRole>()
                .eq(SysRole::getId, id)
                .set(SysRole::getPermissionScope, permissionScope));
        role.setPermissionScope(permissionScope);

        operLogService.recordSuccess(current.getUserId(), current.getRealName(), MODULE_NAME, "修改",
                "修改角色权限 " + role.getRoleName() + "，菜单：" + orderedMenus
                        + "，操作：" + orderedActions,
                clientIp);
        return new SysRolePermissionVO(role, orderedMenus, orderedActions, maxMenus, maxActions);
    }

    private SysRolePermissionVO toVO(SysRole role) {
        List<String> menus = new ArrayList<>();
        List<String> actions = new ArrayList<>();
        if (StringUtils.hasText(role.getPermissionScope())) {
            try {
                JsonNode root = objectMapper.readTree(role.getPermissionScope());
                menus.addAll(readStrings(root.path("menus")));
                actions.addAll(readStrings(root.path("actions")));
            } catch (JsonProcessingException ex) {
                log.warn("角色权限配置不是合法 JSON，roleCode={}", role.getRoleCode());
            }
        }
        return new SysRolePermissionVO(role, menus, actions,
                RolePermissionLimit.menus(role.getRoleCode()),
                RolePermissionLimit.actions(role.getRoleCode()));
    }

    private List<String> readStrings(JsonNode node) {
        Set<String> values = new LinkedHashSet<>();
        if (node != null && node.isArray()) {
            for (JsonNode item : node) {
                if (item.isTextual() && StringUtils.hasText(item.asText())) {
                    values.add(item.asText());
                }
            }
        }
        return new ArrayList<>(values);
    }

    private String writePermissionScope(List<String> menus, List<String> actions) {
        Map<String, List<String>> scope = new LinkedHashMap<>();
        scope.put("menus", menus);
        scope.put("actions", actions);
        try {
            return objectMapper.writeValueAsString(scope);
        } catch (JsonProcessingException ex) {
            throw new BusinessException(Result.CODE_SERVER_ERROR, "角色权限保存失败");
        }
    }

    private LoginUser requireCurrentUser() {
        LoginUser current = UserContext.get();
        if (current == null) {
            throw new BusinessException(Result.CODE_UNAUTHORIZED, "未登录或登录已失效");
        }
        return current;
    }
}
