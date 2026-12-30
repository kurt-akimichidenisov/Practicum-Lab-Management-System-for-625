package com.lab.management.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.lab.management.common.BusinessException;
import com.lab.management.common.Result;
import com.lab.management.dto.SysDictCreateRequest;
import com.lab.management.dto.SysDictUpdateRequest;
import com.lab.management.entity.SysDict;
import com.lab.management.mapper.SysDictMapper;
import com.lab.management.security.LoginUser;
import com.lab.management.security.UserContext;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
public class SysDictService {

    private static final int DEFAULT_SORT_ORDER = 0;
    private static final int STATUS_ENABLED = 1;
    private static final int STATUS_DISABLED = 0;
    private static final String MODULE_NAME = "系统设置";

    private final SysDictMapper sysDictMapper;
    private final OperLogService operLogService;

    public SysDictService(SysDictMapper sysDictMapper, OperLogService operLogService) {
        this.sysDictMapper = sysDictMapper;
        this.operLogService = operLogService;
    }

    public List<SysDict> list(String dictType, Integer status, boolean canViewAll) {
        LambdaQueryWrapper<SysDict> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(dictType)) {
            wrapper.eq(SysDict::getDictType, dictType.trim());
        }
        if (canViewAll) {
            if (status != null) {
                wrapper.eq(SysDict::getStatus, status);
            }
        } else {
            wrapper.eq(SysDict::getStatus, STATUS_ENABLED);
        }
        wrapper.orderByAsc(SysDict::getDictType)
                .orderByAsc(SysDict::getSortOrder)
                .orderByAsc(SysDict::getId);
        return sysDictMapper.selectList(wrapper);
    }

    @Transactional
    public SysDict create(SysDictCreateRequest request, String clientIp) {
        LoginUser current = requireCurrentUser();
        String dictType = request.getDictType().trim();
        String dictCode = request.getDictCode().trim();
        String dictName = request.getDictName().trim();
        int sortOrder = request.getSortOrder() == null ? DEFAULT_SORT_ORDER : request.getSortOrder();
        int status = request.getStatus() == null ? STATUS_ENABLED : request.getStatus();
        validateStatus(status);
        checkDictCodeUnique(dictType, dictCode);

        SysDict dict = new SysDict();
        dict.setDictType(dictType);
        dict.setDictCode(dictCode);
        dict.setDictName(dictName);
        dict.setSortOrder(sortOrder);
        dict.setStatus(status);
        dict.setRemark(trimToNull(request.getRemark()));
        try {
            sysDictMapper.insert(dict);
        } catch (DuplicateKeyException ex) {
            throw new BusinessException(Result.CODE_CONFLICT, "字典编码已存在");
        }

        SysDict saved = sysDictMapper.selectById(dict.getId());
        operLogService.recordSuccess(current.getUserId(), current.getRealName(), MODULE_NAME, "新增",
                "新增字典项 " + dictType + "/" + dictCode + "（" + dictName + "）", clientIp);
        return saved != null ? saved : dict;
    }

    @Transactional
    public SysDict update(Long id, SysDictUpdateRequest request, String clientIp) {
        LoginUser current = requireCurrentUser();
        SysDict existing = sysDictMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(Result.CODE_NOT_FOUND, "字典项不存在");
        }

        String newName = null;
        if (request.getDictName() != null) {
            newName = request.getDictName().trim();
            if (newName.isEmpty()) {
                throw new BusinessException(Result.CODE_BAD_REQUEST, "字典名称不能为空");
            }
        }
        if (request.getStatus() != null) {
            validateStatus(request.getStatus());
        }
        boolean hasChange = newName != null
                || request.getSortOrder() != null
                || request.getStatus() != null
                || request.getRemark() != null;
        if (!hasChange) {
            return existing;
        }

        LambdaUpdateWrapper<SysDict> wrapper = new LambdaUpdateWrapper<SysDict>()
                .eq(SysDict::getId, id);
        if (newName != null) {
            wrapper.set(SysDict::getDictName, newName);
        }
        if (request.getSortOrder() != null) {
            wrapper.set(SysDict::getSortOrder, request.getSortOrder());
        }
        if (request.getStatus() != null) {
            wrapper.set(SysDict::getStatus, request.getStatus());
        }
        if (request.getRemark() != null) {
            wrapper.set(SysDict::getRemark, trimToNull(request.getRemark()));
        }
        sysDictMapper.update(null, wrapper);

        SysDict saved = sysDictMapper.selectById(id);
        String changeDesc = (newName != null && !newName.equals(existing.getDictName()))
                ? "，名称：" + existing.getDictName() + " → " + newName
                : "";
        operLogService.recordSuccess(current.getUserId(), current.getRealName(), MODULE_NAME, "修改",
                "修改字典项 " + existing.getDictType() + "/" + existing.getDictCode() + changeDesc,
                clientIp);
        return saved != null ? saved : existing;
    }

    private void validateStatus(int status) {
        if (status != STATUS_ENABLED && status != STATUS_DISABLED) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "状态只能是0或1");
        }
    }

    private void checkDictCodeUnique(String dictType, String dictCode) {
        Long count = sysDictMapper.selectCount(new LambdaQueryWrapper<SysDict>()
                .eq(SysDict::getDictType, dictType)
                .eq(SysDict::getDictCode, dictCode));
        if (count != null && count > 0) {
            throw new BusinessException(Result.CODE_CONFLICT, "字典编码已存在");
        }
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private LoginUser requireCurrentUser() {
        LoginUser current = UserContext.get();
        if (current == null) {
            throw new BusinessException(Result.CODE_UNAUTHORIZED, "未登录或登录已失效");
        }
        return current;
    }
}
