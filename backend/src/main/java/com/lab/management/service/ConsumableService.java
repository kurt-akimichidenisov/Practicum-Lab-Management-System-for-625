package com.lab.management.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.core.toolkit.support.SFunction;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.lab.management.common.BusinessException;
import com.lab.management.common.PageResult;
import com.lab.management.common.Result;
import com.lab.management.dto.ConsumableRequest;
import com.lab.management.dto.ConsumableStockInRequest;
import com.lab.management.dto.ConsumableStockOutRequest;
import com.lab.management.dto.ConsumableStockRecordVO;
import com.lab.management.dto.ConsumableVO;
import com.lab.management.entity.Consumable;
import com.lab.management.entity.ConsumableStockRecord;
import com.lab.management.entity.SysUser;
import com.lab.management.mapper.ConsumableMapper;
import com.lab.management.mapper.ConsumableStockRecordMapper;
import com.lab.management.mapper.SysUserMapper;
import com.lab.management.security.LoginUser;
import com.lab.management.security.UserContext;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class ConsumableService {

    private static final int DEFAULT_PAGE = 1;
    private static final int DEFAULT_SIZE = 10;
    private static final int MIN_SIZE = 1;
    private static final int MAX_SIZE = 100;
    private static final int DEFAULT_MIN_STOCK_THRESHOLD = 10;

    private static final String RECORD_TYPE_IN = "入库";
    private static final String RECORD_TYPE_OUT = "领用出库";
    private static final Set<String> SORT_FIELDS = Set.of(
            "consumableCode", "currentStock", "refPrice", "createdAt");
    private static final DateTimeFormatter RECORD_NO_TIME_FORMAT = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
    private static final int RECORD_NO_MAX_ATTEMPTS = 3;
    private static final BigDecimal MAX_TOTAL_AMOUNT = new BigDecimal("9999999999.99");

    private final ConsumableMapper consumableMapper;
    private final ConsumableStockRecordMapper consumableStockRecordMapper;
    private final SysUserMapper sysUserMapper;
    private final OperLogService operLogService;

    public ConsumableService(ConsumableMapper consumableMapper,
                             ConsumableStockRecordMapper consumableStockRecordMapper,
                             SysUserMapper sysUserMapper,
                             OperLogService operLogService) {
        this.consumableMapper = consumableMapper;
        this.consumableStockRecordMapper = consumableStockRecordMapper;
        this.sysUserMapper = sysUserMapper;
        this.operLogService = operLogService;
    }

    public PageResult<ConsumableVO> page(String keyword, Boolean lowStock, Integer page, Integer size,
                                         String sortField, String sortOrder) {
        int currentPage = resolvePage(page);
        int pageSize = resolveSize(size);
        String field = StringUtils.hasText(sortField) ? sortField.trim() : null;
        String order = StringUtils.hasText(sortOrder)
                ? sortOrder.trim().toLowerCase(Locale.ROOT)
                : "asc";
        if (!"asc".equals(order) && !"desc".equals(order)) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "排序方向只能是 asc 或 desc");
        }
        if (field != null && !SORT_FIELDS.contains(field)) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "不支持的排序字段：" + field);
        }

        LambdaQueryWrapper<Consumable> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(keyword)) {
            String kw = keyword.trim();
            wrapper.and(w -> w.like(Consumable::getConsumableCode, kw)
                    .or()
                    .like(Consumable::getConsumableName, kw));
        }
        if (Boolean.TRUE.equals(lowStock)) {
            wrapper.apply("current_stock < min_stock_threshold");
        }

        if (field == null) {
            wrapper.orderByAsc(Consumable::getId);
        } else {
            SFunction<Consumable, ?> column = resolveSortColumn(field);
            if ("desc".equals(order)) {
                wrapper.orderByDesc(column);
            } else {
                wrapper.orderByAsc(column);
            }
            wrapper.orderByAsc(Consumable::getId);
        }

        Page<Consumable> result = consumableMapper.selectPage(new Page<>(currentPage, pageSize), wrapper);
        List<ConsumableVO> list = result.getRecords().stream()
                .map(ConsumableVO::new)
                .toList();
        return new PageResult<>(list, result.getTotal());
    }

    @Transactional
    public ConsumableVO create(ConsumableRequest request, String clientIp) {
        LoginUser current = requireCurrentUser();
        String consumableCode = request.getConsumableCode().trim();
        String consumableName = request.getConsumableName().trim();
        String unit = request.getUnit().trim();
        BigDecimal refPrice = request.getRefPrice();
        validateRefPrice(refPrice);
        int minStockThreshold = resolveMinStockThreshold(request.getMinStockThreshold());
        checkConsumableCodeUnique(consumableCode, null);

        Consumable consumable = new Consumable();
        consumable.setConsumableCode(consumableCode);
        consumable.setConsumableName(consumableName);
        consumable.setSpecModel(trimToNull(request.getSpecModel()));
        consumable.setUnit(unit);
        consumable.setRefPrice(refPrice);
        consumable.setCurrentStock(0);
        consumable.setMinStockThreshold(minStockThreshold);
        consumable.setRemark(trimToNull(request.getRemark()));
        try {
            consumableMapper.insert(consumable);
        } catch (DuplicateKeyException ex) {
            throw new BusinessException(Result.CODE_CONFLICT, "耗材编号已存在");
        }

        Consumable saved = consumableMapper.selectById(consumable.getId());
        operLogService.recordSuccess(current.getUserId(), current.getRealName(), "耗材管理", "新增",
                "新增耗材 " + consumableCode + "（" + consumableName + "）", clientIp);
        return new ConsumableVO(saved != null ? saved : consumable);
    }

    @Transactional
    public ConsumableVO update(Long id, ConsumableRequest request, String clientIp) {
        LoginUser current = requireCurrentUser();
        Consumable existing = consumableMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(Result.CODE_NOT_FOUND, "耗材不存在");
        }
        String consumableCode = request.getConsumableCode().trim();
        String consumableName = request.getConsumableName().trim();
        String unit = request.getUnit().trim();
        BigDecimal refPrice = request.getRefPrice();
        validateRefPrice(refPrice);
        int minStockThreshold = resolveMinStockThreshold(request.getMinStockThreshold());
        checkConsumableCodeUnique(consumableCode, id);

        LambdaUpdateWrapper<Consumable> wrapper = new LambdaUpdateWrapper<Consumable>()
                .eq(Consumable::getId, id)
                .set(Consumable::getConsumableCode, consumableCode)
                .set(Consumable::getConsumableName, consumableName)
                .set(Consumable::getSpecModel, trimToNull(request.getSpecModel()))
                .set(Consumable::getUnit, unit)
                .set(Consumable::getRefPrice, refPrice)
                .set(Consumable::getMinStockThreshold, minStockThreshold)
                .set(Consumable::getRemark, trimToNull(request.getRemark()));
        try {
            consumableMapper.update(null, wrapper);
        } catch (DuplicateKeyException ex) {
            throw new BusinessException(Result.CODE_CONFLICT, "耗材编号已存在");
        }

        Consumable updated = consumableMapper.selectById(id);
        operLogService.recordSuccess(current.getUserId(), current.getRealName(), "耗材管理", "修改",
                "修改耗材 " + consumableCode + "（" + consumableName + "）", clientIp);
        return new ConsumableVO(updated);
    }

    @Transactional
    public void delete(Long id, String clientIp) {
        LoginUser current = requireCurrentUser();
        Consumable existing = consumableMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(Result.CODE_NOT_FOUND, "耗材不存在");
        }
        Long recordCount = consumableStockRecordMapper.selectCount(
                new LambdaQueryWrapper<ConsumableStockRecord>()
                        .eq(ConsumableStockRecord::getConsumableId, id));
        if (recordCount != null && recordCount > 0) {
            throw new BusinessException(Result.CODE_CONFLICT, "耗材已有出入库记录，不能删除");
        }
        try {
            consumableMapper.deleteById(id);
        } catch (DataIntegrityViolationException ex) {
            throw new BusinessException(Result.CODE_CONFLICT, "耗材已有出入库记录，不能删除");
        }
        operLogService.recordSuccess(current.getUserId(), current.getRealName(), "耗材管理", "删除",
                "删除耗材 " + existing.getConsumableCode() + "（" + existing.getConsumableName() + "）",
                clientIp);
    }

    @Transactional
    public ConsumableStockRecordVO stockIn(ConsumableStockInRequest request, String clientIp) {
        LoginUser current = requireCurrentUser();
        Consumable consumable = consumableMapper.selectById(request.getConsumableId());
        if (consumable == null) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "耗材不存在");
        }
        int quantity = request.getQuantity();
        BigDecimal unitPrice = request.getUnitPrice() == null
                ? consumable.getRefPrice()
                : request.getUnitPrice();
        validateUnitPrice(unitPrice);
        unitPrice = unitPrice.setScale(2, RoundingMode.HALF_UP);
        BigDecimal totalAmount = calculateTotalAmount(quantity, unitPrice);

        int updated = consumableMapper.update(null, new LambdaUpdateWrapper<Consumable>()
                .eq(Consumable::getId, consumable.getId())
                .setSql("current_stock = current_stock + {0}", quantity));
        if (updated == 0) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "耗材不存在");
        }

        LocalDateTime now = LocalDateTime.now();
        ConsumableStockRecord record = new ConsumableStockRecord();
        record.setConsumableId(consumable.getId());
        record.setRecordType(RECORD_TYPE_IN);
        record.setQuantity(quantity);
        record.setUnitPrice(unitPrice);
        record.setTotalAmount(totalAmount);
        record.setRecipientId(null);
        record.setOperatorId(current.getUserId());
        record.setOperatorName(current.getRealName());
        record.setRecordTime(now);
        record.setRemark(trimToNull(request.getRemark()));
        insertRecordWithRetry(record, "RK", now);

        operLogService.recordSuccess(current.getUserId(), current.getRealName(), "耗材管理", "入库",
                "耗材入库 " + consumable.getConsumableCode() + "（" + consumable.getConsumableName()
                        + "），数量 " + quantity + "，金额 " + totalAmount.toPlainString()
                        + "，入库单 " + record.getRecordNo(), clientIp);
        return new ConsumableStockRecordVO(record, consumable, null);
    }

    @Transactional
    public ConsumableStockRecordVO stockOut(ConsumableStockOutRequest request, String clientIp) {
        LoginUser current = requireCurrentUser();
        Recipient recipient = resolveRecipient(request.getRecipientUsername(), current);
        Consumable consumable = consumableMapper.selectById(request.getConsumableId());
        if (consumable == null) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "耗材不存在");
        }
        int quantity = request.getQuantity();
        BigDecimal unitPrice = consumable.getRefPrice().setScale(2, RoundingMode.HALF_UP);
        validateUnitPrice(unitPrice);
        BigDecimal totalAmount = calculateTotalAmount(quantity, unitPrice);

        int updated = consumableMapper.update(null, new LambdaUpdateWrapper<Consumable>()
                .eq(Consumable::getId, consumable.getId())
                .ge(Consumable::getCurrentStock, quantity)
                .setSql("current_stock = current_stock - {0}", quantity));
        if (updated == 0) {
            throw new BusinessException(Result.CODE_CONFLICT, "库存不足");
        }

        LocalDateTime now = LocalDateTime.now();
        ConsumableStockRecord record = new ConsumableStockRecord();
        record.setConsumableId(consumable.getId());
        record.setRecordType(RECORD_TYPE_OUT);
        record.setQuantity(quantity);
        record.setUnitPrice(unitPrice);
        record.setTotalAmount(totalAmount);
        record.setRecipientId(recipient.id());
        record.setOperatorId(current.getUserId());
        record.setOperatorName(current.getRealName());
        record.setRecordTime(now);
        record.setRemark(trimToNull(request.getRemark()));
        insertRecordWithRetry(record, "CK", now);

        operLogService.recordSuccess(current.getUserId(), current.getRealName(), "耗材管理", "出库",
                "耗材领用出库 " + consumable.getConsumableCode() + "（" + consumable.getConsumableName()
                        + "），数量 " + quantity + "，领用人 " + recipient.name()
                        + "，金额 " + totalAmount.toPlainString()
                        + "，出库单 " + record.getRecordNo(), clientIp);
        return new ConsumableStockRecordVO(record, consumable, recipient.name());
    }

    private Recipient resolveRecipient(String recipientUsername, LoginUser current) {
        if (StringUtils.hasText(recipientUsername)) {
            String username = recipientUsername.trim();
            SysUser recipient = sysUserMapper.selectOne(new LambdaQueryWrapper<SysUser>()
                    .eq(SysUser::getUsername, username)
                    .eq(SysUser::getStatus, 1));
            if (recipient == null) {
                throw new BusinessException(Result.CODE_BAD_REQUEST, "领用用户不存在或已停用");
            }
            return new Recipient(recipient.getId(), recipient.getRealName());
        }
        return new Recipient(current.getUserId(), current.getRealName());
    }

    private void insertRecordWithRetry(ConsumableStockRecord record, String prefix, LocalDateTime now) {
        boolean inserted = false;
        for (int attempt = 0; attempt < RECORD_NO_MAX_ATTEMPTS && !inserted; attempt++) {
            record.setId(null);
            record.setRecordNo(prefix + now.format(RECORD_NO_TIME_FORMAT)
                    + String.format("%03d", ThreadLocalRandom.current().nextInt(1000)));
            try {
                consumableStockRecordMapper.insert(record);
                inserted = true;
            } catch (DuplicateKeyException ex) {
                // 出入库单号撞上唯一键，重新生成后重试
            }
        }
        if (!inserted) {
            throw new BusinessException(Result.CODE_CONFLICT, "出入库单号生成失败，请重试");
        }
    }

    private BigDecimal calculateTotalAmount(int quantity, BigDecimal unitPrice) {
        BigDecimal totalAmount = unitPrice.multiply(BigDecimal.valueOf(quantity))
                .setScale(2, RoundingMode.HALF_UP);
        if (totalAmount.compareTo(MAX_TOTAL_AMOUNT) > 0) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "金额超出允许范围");
        }
        return totalAmount;
    }

    private void validateUnitPrice(BigDecimal unitPrice) {
        if (unitPrice == null || unitPrice.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "单价必须大于0");
        }
    }

    private void validateRefPrice(BigDecimal refPrice) {
        if (refPrice == null || refPrice.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "参考单价必须大于0");
        }
    }

    private int resolveMinStockThreshold(Integer minStockThreshold) {
        if (minStockThreshold == null) {
            return DEFAULT_MIN_STOCK_THRESHOLD;
        }
        if (minStockThreshold < 0) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "预警下限不能小于0");
        }
        return minStockThreshold;
    }

    private void checkConsumableCodeUnique(String consumableCode, Long excludeId) {
        LambdaQueryWrapper<Consumable> wrapper = new LambdaQueryWrapper<Consumable>()
                .eq(Consumable::getConsumableCode, consumableCode);
        if (excludeId != null) {
            wrapper.ne(Consumable::getId, excludeId);
        }
        Long count = consumableMapper.selectCount(wrapper);
        if (count != null && count > 0) {
            throw new BusinessException(Result.CODE_CONFLICT, "耗材编号已存在");
        }
    }

    private SFunction<Consumable, ?> resolveSortColumn(String field) {
        return switch (field) {
            case "consumableCode" -> Consumable::getConsumableCode;
            case "currentStock" -> Consumable::getCurrentStock;
            case "refPrice" -> Consumable::getRefPrice;
            default -> Consumable::getCreatedAt;
        };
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

    private record Recipient(Long id, String name) {
    }
}
