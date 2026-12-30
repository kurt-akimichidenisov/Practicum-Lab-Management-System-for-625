package com.lab.management.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.lab.management.common.BusinessException;
import com.lab.management.common.PageResult;
import com.lab.management.common.Result;
import com.lab.management.dto.SysUserCreateRequest;
import com.lab.management.dto.SysUserStatusRequest;
import com.lab.management.dto.SysUserUpdateRequest;
import com.lab.management.dto.SysUserVO;
import com.lab.management.entity.SysRole;
import com.lab.management.entity.SysUser;
import com.lab.management.entity.SysUserRole;
import com.lab.management.mapper.SysRoleMapper;
import com.lab.management.mapper.SysUserMapper;
import com.lab.management.mapper.SysUserRoleMapper;
import com.lab.management.security.LoginUser;
import com.lab.management.security.UserContext;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.Collection;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class SysUserService {

    private static final int DEFAULT_PAGE = 1;
    private static final int DEFAULT_SIZE = 10;
    private static final int MIN_SIZE = 1;
    private static final int MAX_SIZE = 100;

    private static final int STATUS_ENABLED = 1;
    private static final int STATUS_DISABLED = 0;
    private static final String ROLE_SYS_ADMIN = "SYS_ADMIN";
    private static final String MODULE_NAME = "系统设置";

    private final SysUserMapper sysUserMapper;
    private final SysRoleMapper sysRoleMapper;
    private final SysUserRoleMapper sysUserRoleMapper;
    private final BCryptPasswordEncoder passwordEncoder;
    private final OperLogService operLogService;

    public SysUserService(SysUserMapper sysUserMapper,
                          SysRoleMapper sysRoleMapper,
                          SysUserRoleMapper sysUserRoleMapper,
                          BCryptPasswordEncoder passwordEncoder,
                          OperLogService operLogService) {
        this.sysUserMapper = sysUserMapper;
        this.sysRoleMapper = sysRoleMapper;
        this.sysUserRoleMapper = sysUserRoleMapper;
        this.passwordEncoder = passwordEncoder;
        this.operLogService = operLogService;
    }

    public PageResult<SysUserVO> page(String keyword, String roleCode, Integer status,
                                      Integer page, Integer size) {
        int currentPage = resolvePage(page);
        int pageSize = resolveSize(size);
        if (status != null && status != STATUS_ENABLED && status != STATUS_DISABLED) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "状态只能是0或1");
        }

        LambdaQueryWrapper<SysUser> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(keyword)) {
            String kw = keyword.trim();
            wrapper.and(w -> w.like(SysUser::getUsername, kw)
                    .or()
                    .like(SysUser::getRealName, kw));
        }
        if (status != null) {
            wrapper.eq(SysUser::getStatus, status);
        }
        if (StringUtils.hasText(roleCode)) {
            SysRole role = findRoleByCode(roleCode.trim());
            if (role == null) {
                return new PageResult<>(List.of(), 0);
            }
            wrapper.exists(true,
                    "SELECT 1 FROM sys_user_role WHERE sys_user_role.user_id = sys_user.id"
                            + " AND sys_user_role.role_id = {0}",
                    role.getId());
        }
        wrapper.orderByAsc(SysUser::getId);

        Page<SysUser> result = sysUserMapper.selectPage(new Page<>(currentPage, pageSize), wrapper);
        List<SysUser> users = result.getRecords();
        Map<Long, SysRole> roleMap = loadRoleMap(users.stream().map(SysUser::getId).toList());
        List<SysUserVO> list = users.stream()
                .map(user -> new SysUserVO(user, roleMap.get(user.getId())))
                .toList();
        return new PageResult<>(list, result.getTotal());
    }

    @Transactional
    public SysUserVO create(SysUserCreateRequest request, String clientIp) {
        LoginUser current = requireCurrentUser();
        String username = request.getUsername().trim();
        String realName = request.getRealName().trim();
        SysRole role = requireEnabledRole(request.getRoleCode().trim());
        checkUsernameUnique(username, null);

        SysUser user = new SysUser();
        user.setUsername(username);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRealName(realName);
        user.setPhone(trimToNull(request.getPhone()));
        user.setDepartment(trimToNull(request.getDepartment()));
        user.setStatus(STATUS_ENABLED);
        user.setTokenVersion(0);
        try {
            sysUserMapper.insert(user);
        } catch (DuplicateKeyException ex) {
            throw new BusinessException(Result.CODE_CONFLICT, "账号已存在");
        }

        SysUserRole link = new SysUserRole();
        link.setUserId(user.getId());
        link.setRoleId(role.getId());
        sysUserRoleMapper.insert(link);

        SysUser saved = sysUserMapper.selectById(user.getId());
        operLogService.recordSuccess(current.getUserId(), current.getRealName(), MODULE_NAME, "新增",
                "新增用户 " + username + "（" + realName + "），角色 " + role.getRoleName(), clientIp);
        return new SysUserVO(saved != null ? saved : user, role);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public SysUserVO update(Long id, SysUserUpdateRequest request, String clientIp) {
        LoginUser current = requireCurrentUser();
        SysUser target = requireUser(id);
        String realName = request.getRealName().trim();
        SysRole newRole = requireEnabledRole(request.getRoleCode().trim());

        List<SysUserRole> links = listRoleLinks(id);
        Set<Long> currentRoleIds = collectRoleIds(links);
        boolean roleChanged = isRoleChanged(currentRoleIds, newRole);
        SysRole currentRole = findPrimaryRole(links);

        if (roleChanged) {
            sysRoleMapper.lockSysAdminRole();
            target = requireUser(id);
            links = listRoleLinks(id);
            currentRoleIds = collectRoleIds(links);
            roleChanged = isRoleChanged(currentRoleIds, newRole);
            currentRole = findPrimaryRole(links);
            if (roleChanged
                    && Integer.valueOf(STATUS_ENABLED).equals(target.getStatus())
                    && currentRoleIds.contains(sysAdminRoleId())
                    && !ROLE_SYS_ADMIN.equals(newRole.getRoleCode())
                    && countOtherEnabledSysAdmins(id) == 0L) {
                throw new BusinessException(Result.CODE_CONFLICT, "至少保留一个启用的系统管理员");
            }
        }

        LambdaUpdateWrapper<SysUser> wrapper = new LambdaUpdateWrapper<SysUser>()
                .eq(SysUser::getId, id)
                .set(SysUser::getRealName, realName)
                .set(SysUser::getPhone, trimToNull(request.getPhone()))
                .set(SysUser::getDepartment, trimToNull(request.getDepartment()));
        if (roleChanged) {
            wrapper.setSql("token_version = token_version + 1");
        }
        sysUserMapper.update(null, wrapper);

        if (roleChanged) {
            sysUserRoleMapper.delete(new LambdaQueryWrapper<SysUserRole>()
                    .eq(SysUserRole::getUserId, id));
            SysUserRole link = new SysUserRole();
            link.setUserId(id);
            link.setRoleId(newRole.getId());
            sysUserRoleMapper.insert(link);
        }

        SysUser saved = sysUserMapper.selectById(id);
        StringBuilder content = new StringBuilder("修改用户 ")
                .append(target.getUsername())
                .append("（")
                .append(realName)
                .append("）");
        if (roleChanged) {
            content.append("，角色 ");
            content.append(currentRole == null ? "无" : currentRole.getRoleName());
            content.append(" → ").append(newRole.getRoleName());
        }
        operLogService.recordSuccess(current.getUserId(), current.getRealName(), MODULE_NAME, "修改",
                content.toString(), clientIp);
        return new SysUserVO(saved != null ? saved : target, newRole);
    }

    @Transactional
    public SysUserVO updateStatus(Long id, SysUserStatusRequest request, String clientIp) {
        LoginUser current = requireCurrentUser();
        Integer status = request.getStatus();
        if (status == null || (status != STATUS_ENABLED && status != STATUS_DISABLED)) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "状态只能是0或1");
        }
        boolean disabling = status == STATUS_DISABLED;
        if (disabling) {
            sysRoleMapper.lockSysAdminRole();
        }
        SysUser target = requireUser(id);
        Integer previousStatus = target.getStatus();

        if (disabling && id.equals(current.getUserId())) {
            throw new BusinessException(Result.CODE_CONFLICT, "不能停用当前登录账号");
        }
        if (disabling
                && Integer.valueOf(STATUS_ENABLED).equals(previousStatus)
                && isSysAdmin(id)
                && countOtherEnabledSysAdmins(id) == 0L) {
            throw new BusinessException(Result.CODE_CONFLICT, "至少保留一个启用的系统管理员");
        }

        LambdaUpdateWrapper<SysUser> wrapper = new LambdaUpdateWrapper<SysUser>()
                .eq(SysUser::getId, id)
                .set(SysUser::getStatus, status);
        if (disabling && Integer.valueOf(STATUS_ENABLED).equals(previousStatus)) {
            wrapper.setSql("token_version = token_version + 1");
        }
        sysUserMapper.update(null, wrapper);

        SysUser saved = sysUserMapper.selectById(id);
        SysRole role = findPrimaryRole(listRoleLinks(id));
        String action = disabling ? "停用" : "启用";
        operLogService.recordSuccess(current.getUserId(), current.getRealName(), MODULE_NAME, action,
                action + "用户 " + target.getUsername() + "（" + target.getRealName() + "）",
                clientIp);
        return new SysUserVO(saved != null ? saved : target, role);
    }

    private SysUser requireUser(Long id) {
        SysUser user = sysUserMapper.selectById(id);
        if (user == null) {
            throw new BusinessException(Result.CODE_NOT_FOUND, "用户不存在");
        }
        return user;
    }

    private SysRole findRoleByCode(String roleCode) {
        return sysRoleMapper.selectOne(new LambdaQueryWrapper<SysRole>()
                .eq(SysRole::getRoleCode, roleCode));
    }

    private SysRole requireEnabledRole(String roleCode) {
        SysRole role = findRoleByCode(roleCode);
        if (role == null || !Integer.valueOf(STATUS_ENABLED).equals(role.getStatus())) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "角色不存在或已停用");
        }
        return role;
    }

    private Long sysAdminRoleId() {
        SysRole role = findRoleByCode(ROLE_SYS_ADMIN);
        return role == null ? null : role.getId();
    }

    private Set<Long> collectRoleIds(List<SysUserRole> links) {
        Set<Long> roleIds = new HashSet<>();
        for (SysUserRole link : links) {
            if (link.getRoleId() != null) {
                roleIds.add(link.getRoleId());
            }
        }
        return roleIds;
    }

    private boolean isRoleChanged(Set<Long> currentRoleIds, SysRole newRole) {
        return !(currentRoleIds.size() == 1 && currentRoleIds.contains(newRole.getId()));
    }

    private boolean isSysAdmin(Long userId) {
        Long roleId = sysAdminRoleId();
        if (roleId == null) {
            return false;
        }
        Long count = sysUserRoleMapper.selectCount(new LambdaQueryWrapper<SysUserRole>()
                .eq(SysUserRole::getUserId, userId)
                .eq(SysUserRole::getRoleId, roleId));
        return count != null && count > 0;
    }

    private long countOtherEnabledSysAdmins(Long excludeUserId) {
        Long roleId = sysAdminRoleId();
        if (roleId == null) {
            return 0L;
        }
        List<SysUserRole> links = sysUserRoleMapper.selectList(
                new LambdaQueryWrapper<SysUserRole>().eq(SysUserRole::getRoleId, roleId));
        Set<Long> userIds = new LinkedHashSet<>();
        for (SysUserRole link : links) {
            if (link.getUserId() != null && !link.getUserId().equals(excludeUserId)) {
                userIds.add(link.getUserId());
            }
        }
        if (userIds.isEmpty()) {
            return 0L;
        }
        Long count = sysUserMapper.selectCount(new LambdaQueryWrapper<SysUser>()
                .eq(SysUser::getStatus, STATUS_ENABLED)
                .in(SysUser::getId, userIds));
        return count == null ? 0L : count;
    }

    private List<SysUserRole> listRoleLinks(Long userId) {
        return sysUserRoleMapper.selectList(new LambdaQueryWrapper<SysUserRole>()
                .eq(SysUserRole::getUserId, userId)
                .orderByAsc(SysUserRole::getId));
    }

    private Map<Long, SysRole> loadRoleMap(Collection<Long> userIds) {
        if (userIds == null || userIds.isEmpty()) {
            return Map.of();
        }
        List<SysUserRole> links = sysUserRoleMapper.selectList(new LambdaQueryWrapper<SysUserRole>()
                .in(SysUserRole::getUserId, userIds)
                .orderByAsc(SysUserRole::getId));
        if (links.isEmpty()) {
            return Map.of();
        }
        Set<Long> roleIds = new LinkedHashSet<>();
        for (SysUserRole link : links) {
            if (link.getRoleId() != null) {
                roleIds.add(link.getRoleId());
            }
        }
        if (roleIds.isEmpty()) {
            return Map.of();
        }
        List<SysRole> roles = sysRoleMapper.selectList(new LambdaQueryWrapper<SysRole>()
                .in(SysRole::getId, roleIds)
                .orderByAsc(SysRole::getId));
        Map<Long, SysRole> roleById = new HashMap<>();
        for (SysRole role : roles) {
            roleById.put(role.getId(), role);
        }
        Map<Long, SysRole> result = new HashMap<>();
        for (SysUserRole link : links) {
            SysRole role = roleById.get(link.getRoleId());
            if (role != null) {
                result.putIfAbsent(link.getUserId(), role);
            }
        }
        return result;
    }

    private SysRole findPrimaryRole(List<SysUserRole> links) {
        if (links == null || links.isEmpty()) {
            return null;
        }
        Set<Long> roleIds = new LinkedHashSet<>();
        for (SysUserRole link : links) {
            if (link.getRoleId() != null) {
                roleIds.add(link.getRoleId());
            }
        }
        if (roleIds.isEmpty()) {
            return null;
        }
        List<SysRole> roles = sysRoleMapper.selectList(new LambdaQueryWrapper<SysRole>()
                .in(SysRole::getId, roleIds)
                .orderByAsc(SysRole::getId));
        Map<Long, SysRole> roleById = new HashMap<>();
        for (SysRole role : roles) {
            roleById.put(role.getId(), role);
        }
        for (SysUserRole link : links) {
            SysRole role = roleById.get(link.getRoleId());
            if (role != null) {
                return role;
            }
        }
        return null;
    }

    private void checkUsernameUnique(String username, Long excludeId) {
        LambdaQueryWrapper<SysUser> wrapper = new LambdaQueryWrapper<SysUser>()
                .eq(SysUser::getUsername, username);
        if (excludeId != null) {
            wrapper.ne(SysUser::getId, excludeId);
        }
        Long count = sysUserMapper.selectCount(wrapper);
        if (count != null && count > 0) {
            throw new BusinessException(Result.CODE_CONFLICT, "账号已存在");
        }
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private int resolvePage(Integer page) {
        return (page == null || page < DEFAULT_PAGE) ? DEFAULT_PAGE : page;
    }

    private int resolveSize(Integer size) {
        if (size == null) {
            return DEFAULT_SIZE;
        }
        return Math.max(MIN_SIZE, Math.min(MAX_SIZE, size));
    }

    private LoginUser requireCurrentUser() {
        LoginUser current = UserContext.get();
        if (current == null) {
            throw new BusinessException(Result.CODE_UNAUTHORIZED, "未登录或登录已失效");
        }
        return current;
    }
}
