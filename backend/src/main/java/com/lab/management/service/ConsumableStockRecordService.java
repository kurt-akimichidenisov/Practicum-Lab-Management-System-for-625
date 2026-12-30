package com.lab.management.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.lab.management.common.BusinessException;
import com.lab.management.common.PageResult;
import com.lab.management.common.Result;
import com.lab.management.dto.ConsumableMonthlyStatVO;
import com.lab.management.dto.ConsumableStockRecordVO;
import com.lab.management.entity.Consumable;
import com.lab.management.entity.ConsumableStockRecord;
import com.lab.management.entity.SysUser;
import com.lab.management.mapper.ConsumableMapper;
import com.lab.management.mapper.ConsumableStockRecordMapper;
import com.lab.management.mapper.SysUserMapper;
import com.lab.management.security.LoginUser;
import com.lab.management.security.UserContext;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class ConsumableStockRecordService {

    private static final int DEFAULT_PAGE = 1;
    private static final int DEFAULT_SIZE = 10;
    private static final int MIN_SIZE = 1;
    private static final int MAX_SIZE = 100;
    private static final String ROLE_LAB_ADMIN = "LAB_ADMIN";
    private static final String RECORD_TYPE_IN = "入库";
    private static final String RECORD_TYPE_OUT = "领用出库";
    private static final BigDecimal ZERO_AMOUNT = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

    private final ConsumableStockRecordMapper consumableStockRecordMapper;
    private final ConsumableMapper consumableMapper;
    private final SysUserMapper sysUserMapper;

    public ConsumableStockRecordService(ConsumableStockRecordMapper consumableStockRecordMapper,
                                        ConsumableMapper consumableMapper,
                                        SysUserMapper sysUserMapper) {
        this.consumableStockRecordMapper = consumableStockRecordMapper;
        this.consumableMapper = consumableMapper;
        this.sysUserMapper = sysUserMapper;
    }

    public PageResult<ConsumableStockRecordVO> page(String keyword, String type, LocalDate startDate,
                                                    LocalDate endDate, Integer page, Integer size) {
        LoginUser current = requireCurrentUser();
        int currentPage = resolvePage(page);
        int pageSize = resolveSize(size);
        boolean isLabAdmin = current.hasRole(ROLE_LAB_ADMIN);

        LambdaQueryWrapper<ConsumableStockRecord> wrapper = new LambdaQueryWrapper<>();
        if (isLabAdmin) {
            if (StringUtils.hasText(type)) {
                String recordType = type.trim();
                if (!RECORD_TYPE_IN.equals(recordType) && !RECORD_TYPE_OUT.equals(recordType)) {
                    throw new BusinessException(Result.CODE_BAD_REQUEST, "类型只能是入库或领用出库");
                }
                wrapper.eq(ConsumableStockRecord::getRecordType, recordType);
            }
        } else {
            wrapper.eq(ConsumableStockRecord::getRecordType, RECORD_TYPE_OUT)
                    .eq(ConsumableStockRecord::getRecipientId, current.getUserId());
        }

        if (StringUtils.hasText(keyword)) {
            String kw = keyword.trim();
            List<Long> consumableIds = consumableMapper.selectList(new LambdaQueryWrapper<Consumable>()
                            .select(Consumable::getId)
                            .and(w -> w.like(Consumable::getConsumableCode, kw)
                                    .or()
                                    .like(Consumable::getConsumableName, kw)))
                    .stream()
                    .map(Consumable::getId)
                    .toList();
            if (consumableIds.isEmpty()) {
                return new PageResult<>(List.of(), 0);
            }
            wrapper.in(ConsumableStockRecord::getConsumableId, consumableIds);
        }
        if (startDate != null) {
            wrapper.ge(ConsumableStockRecord::getRecordTime, startDate.atStartOfDay());
        }
        if (endDate != null) {
            wrapper.lt(ConsumableStockRecord::getRecordTime, endDate.plusDays(1).atStartOfDay());
        }
        wrapper.orderByDesc(ConsumableStockRecord::getRecordTime)
                .orderByDesc(ConsumableStockRecord::getId);

        Page<ConsumableStockRecord> result = consumableStockRecordMapper.selectPage(
                new Page<>(currentPage, pageSize), wrapper);
        return new PageResult<>(toVOList(result.getRecords()), result.getTotal());
    }

    public List<ConsumableMonthlyStatVO> monthlyStats(Integer year) {
        int targetYear = year == null ? LocalDate.now().getYear() : year;
        if (targetYear < 1000 || targetYear > 9999) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "年份不合法");
        }
        LocalDateTime start = LocalDate.of(targetYear, 1, 1).atStartOfDay();
        LocalDateTime end = start.plusYears(1);

        List<Map<String, Object>> rows = consumableStockRecordMapper.selectMaps(
                new QueryWrapper<ConsumableStockRecord>()
                        .select("MONTH(record_time) AS month",
                                "SUM(CASE WHEN record_type = '领用出库' THEN quantity ELSE 0 END) AS outbound_quantity",
                                "SUM(CASE WHEN record_type = '领用出库' THEN total_amount ELSE 0 END) AS outbound_amount",
                                "SUM(CASE WHEN record_type = '入库' THEN total_amount ELSE 0 END) AS inbound_amount")
                        .ge("record_time", start)
                        .lt("record_time", end)
                        .groupBy("MONTH(record_time)"));

        List<ConsumableMonthlyStatVO> result = new ArrayList<>();
        for (int month = 1; month <= 12; month++) {
            result.add(new ConsumableMonthlyStatVO(month, 0L, ZERO_AMOUNT, ZERO_AMOUNT));
        }
        for (Map<String, Object> row : rows) {
            Integer month = mapInteger(row.get("month"));
            if (month == null || month < 1 || month > 12) {
                continue;
            }
            result.set(month - 1, new ConsumableMonthlyStatVO(
                    month,
                    mapLong(row.get("outbound_quantity")),
                    mapDecimal(row.get("outbound_amount")),
                    mapDecimal(row.get("inbound_amount"))));
        }
        return result;
    }

    private List<ConsumableStockRecordVO> toVOList(List<ConsumableStockRecord> records) {
        if (records.isEmpty()) {
            return List.of();
        }
        Set<Long> consumableIds = new HashSet<>();
        Set<Long> recipientIds = new HashSet<>();
        for (ConsumableStockRecord record : records) {
            if (record.getConsumableId() != null) {
                consumableIds.add(record.getConsumableId());
            }
            if (record.getRecipientId() != null) {
                recipientIds.add(record.getRecipientId());
            }
        }
        Map<Long, Consumable> consumableMap = new HashMap<>();
        if (!consumableIds.isEmpty()) {
            for (Consumable consumable : consumableMapper.selectByIds(consumableIds)) {
                consumableMap.put(consumable.getId(), consumable);
            }
        }
        Map<Long, String> recipientNames = new HashMap<>();
        if (!recipientIds.isEmpty()) {
            for (SysUser user : sysUserMapper.selectByIds(recipientIds)) {
                recipientNames.put(user.getId(), user.getRealName());
            }
        }
        return records.stream()
                .map(record -> new ConsumableStockRecordVO(record,
                        consumableMap.get(record.getConsumableId()),
                        record.getRecipientId() == null ? null : recipientNames.get(record.getRecipientId())))
                .toList();
    }

    private Integer mapInteger(Object value) {
        if (value == null) {
            return null;
        }
        if (value instanceof Number number) {
            return number.intValue();
        }
        return Integer.valueOf(String.valueOf(value));
    }

    private long mapLong(Object value) {
        if (value == null) {
            return 0L;
        }
        if (value instanceof Number number) {
            return number.longValue();
        }
        return Long.parseLong(String.valueOf(value));
    }

    private BigDecimal mapDecimal(Object value) {
        if (value == null) {
            return ZERO_AMOUNT;
        }
        BigDecimal decimal = value instanceof BigDecimal
                ? (BigDecimal) value
                : new BigDecimal(String.valueOf(value));
        return decimal.setScale(2, RoundingMode.HALF_UP);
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
