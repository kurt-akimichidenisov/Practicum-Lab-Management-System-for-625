package com.lab.management.service;

import com.lab.management.entity.SysOperLog;
import com.lab.management.mapper.SysOperLogMapper;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class OperLogService {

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

    private String truncate(String value, int maxLength) {
        if (value == null) {
            return "";
        }
        return value.length() <= maxLength ? value : value.substring(0, maxLength);
    }
}
