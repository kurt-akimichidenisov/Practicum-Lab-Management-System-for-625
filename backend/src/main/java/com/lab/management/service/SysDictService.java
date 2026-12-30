package com.lab.management.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.lab.management.entity.SysDict;
import com.lab.management.mapper.SysDictMapper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
public class SysDictService {

    private final SysDictMapper sysDictMapper;

    public SysDictService(SysDictMapper sysDictMapper) {
        this.sysDictMapper = sysDictMapper;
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
            wrapper.eq(SysDict::getStatus, 1);
        }
        wrapper.orderByAsc(SysDict::getDictType)
                .orderByAsc(SysDict::getSortOrder)
                .orderByAsc(SysDict::getId);
        return sysDictMapper.selectList(wrapper);
    }
}
