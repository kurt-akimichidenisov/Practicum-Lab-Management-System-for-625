package com.lab.management.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.lab.management.common.BusinessException;
import com.lab.management.common.PageResult;
import com.lab.management.common.Result;
import com.lab.management.entity.SysOperLog;
import com.lab.management.mapper.SysOperLogMapper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;

@Service
public class OperLogService {

    private static final int DEFAULT_PAGE = 1;
    private static final int DEFAULT_SIZE = 10;
    private static final int MIN_SIZE = 1;
    private static final int MAX_SIZE = 100;

    private final SysOperLogMapper sysOperLogMapper;

    public OperLogService(SysOperLogMapper sysOperLogMapper) {
        this.sysOperLogMapper = sysOperLogMapper;
    }

    public void recordSuccess(Long operatorId, String operatorName, String moduleName,
                              String operType, String operContent, String requestIp) {
        SysOperLog operLog = new SysOperLog();
        operLog.setOperatorId(operatorId);
        operLog.setOperatorName(truncate(operatorName, 50));
        operLog.setModuleName(truncate(moduleName, 50));
        operLog.setOperType(truncate(operType, 32));
        operLog.setOperContent(truncate(operContent, 500));
        operLog.setRequestIp(requestIp);
        operLog.setOperResult("成功");
        operLog.setOperTime(LocalDateTime.now());
        sysOperLogMapper.insert(operLog);
    }

    public PageResult<SysOperLog> page(String moduleName, String operatorKeyword, String operType,
                                       String startTime, String endTime, Integer page, Integer size) {
        int currentPage = (page == null || page < DEFAULT_PAGE) ? DEFAULT_PAGE : page;
        int pageSize = size == null ? DEFAULT_SIZE : Math.max(MIN_SIZE, Math.min(MAX_SIZE, size));
        LocalDateTime start = parseTime(startTime, false);
        LocalDateTime end = parseTime(endTime, true);

        LambdaQueryWrapper<SysOperLog> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(moduleName)) {
            wrapper.eq(SysOperLog::getModuleName, moduleName.trim());
        }
        if (StringUtils.hasText(operatorKeyword)) {
            wrapper.like(SysOperLog::getOperatorName, operatorKeyword.trim());
        }
        if (StringUtils.hasText(operType)) {
            wrapper.eq(SysOperLog::getOperType, operType.trim());
        }
        if (start != null) {
            wrapper.ge(SysOperLog::getOperTime, start);
        }
        if (end != null) {
            wrapper.le(SysOperLog::getOperTime, end);
        }
        wrapper.orderByDesc(SysOperLog::getOperTime)
                .orderByDesc(SysOperLog::getId);
        Page<SysOperLog> result = sysOperLogMapper.selectPage(new Page<>(currentPage, pageSize), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal());
    }

    private LocalDateTime parseTime(String value, boolean endOfRange) {
        if (!StringUtils.hasText(value)) {
            return null;
        }
        String text = value.trim();
        try {
            if (text.length() == 10) {
                LocalDate date = LocalDate.parse(text);
                return endOfRange
                        ? date.plusDays(1).atStartOfDay().minusNanos(1)
                        : date.atStartOfDay();
            }
            return LocalDateTime.parse(text.replace(' ', 'T'));
        } catch (DateTimeParseException ex) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "操作时间格式不正确");
        }
    }

    private String truncate(String value, int maxLength) {
        if (value == null) {
            return "";
        }
        return value.length() <= maxLength ? value : value.substring(0, maxLength);
    }
}
