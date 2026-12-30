package com.lab.management.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.core.toolkit.support.SFunction;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.lab.management.common.BusinessException;
import com.lab.management.common.PageResult;
import com.lab.management.common.Result;
import com.lab.management.dto.CurrentBorrowResponse;
import com.lab.management.dto.EquipmentCreateRequest;
import com.lab.management.dto.EquipmentDetailResponse;
import com.lab.management.dto.EquipmentStatusRequest;
import com.lab.management.dto.EquipmentUpdateRequest;
import com.lab.management.dto.EquipmentVO;
import com.lab.management.entity.Equipment;
import com.lab.management.entity.EquipmentBorrow;
import com.lab.management.entity.EquipmentStatusLog;
import com.lab.management.entity.LabRoom;
import com.lab.management.entity.SysDict;
import com.lab.management.entity.SysUser;
import com.lab.management.mapper.EquipmentBorrowMapper;
import com.lab.management.mapper.EquipmentMapper;
import com.lab.management.mapper.EquipmentStatusLogMapper;
import com.lab.management.mapper.LabRoomMapper;
import com.lab.management.mapper.SysDictMapper;
import com.lab.management.mapper.SysUserMapper;
import com.lab.management.security.LoginUser;
import com.lab.management.security.UserContext;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class EquipmentService {

    private static final int DEFAULT_PAGE = 1;
    private static final int DEFAULT_SIZE = 10;
    private static final int MIN_SIZE = 1;
    private static final int MAX_SIZE = 100;

    private static final String STATUS_IDLE = "闲置";
    private static final String BORROW_STATUS_BORROWING = "借用中";
    private static final Set<String> ALLOWED_STATUS = Set.of("在用", "闲置", "维修", "报废");
    private static final Set<String> SORT_FIELDS = Set.of("equipmentCode", "purchaseDate", "unitPrice", "createdAt");
    private static final String DICT_EQUIPMENT_CATEGORY = "equipment_category";

    private final EquipmentMapper equipmentMapper;
    private final EquipmentStatusLogMapper equipmentStatusLogMapper;
    private final EquipmentBorrowMapper equipmentBorrowMapper;
    private final LabRoomMapper labRoomMapper;
    private final SysDictMapper sysDictMapper;
    private final SysUserMapper sysUserMapper;
    private final OperLogService operLogService;

    public EquipmentService(EquipmentMapper equipmentMapper,
                            EquipmentStatusLogMapper equipmentStatusLogMapper,
                            EquipmentBorrowMapper equipmentBorrowMapper,
                            LabRoomMapper labRoomMapper,
                            SysDictMapper sysDictMapper,
                            SysUserMapper sysUserMapper,
                            OperLogService operLogService) {
        this.equipmentMapper = equipmentMapper;
        this.equipmentStatusLogMapper = equipmentStatusLogMapper;
        this.equipmentBorrowMapper = equipmentBorrowMapper;
        this.labRoomMapper = labRoomMapper;
        this.sysDictMapper = sysDictMapper;
        this.sysUserMapper = sysUserMapper;
        this.operLogService = operLogService;
    }

    public PageResult<EquipmentVO> page(String keyword, String categoryCode, Long roomId, String status,
                                        Integer page, Integer size, String sortField, String sortOrder) {
        return pageInternal(keyword, categoryCode, roomId, status, page, size, sortField, sortOrder, false);
    }

    public PageResult<EquipmentVO> idle(String keyword, Long roomId, Integer page, Integer size) {
        return pageInternal(keyword, null, roomId, STATUS_IDLE, page, size, null, null, true);
    }

    private PageResult<EquipmentVO> pageInternal(String keyword, String categoryCode, Long roomId, String status,
                                                 Integer page, Integer size, String sortField, String sortOrder,
                                                 boolean onlyAvailableRoom) {
        int currentPage = resolvePage(page);
        int pageSize = resolveSize(size);
        String field = StringUtils.hasText(sortField) ? sortField.trim() : null;
        String order = StringUtils.hasText(sortOrder) ? sortOrder.trim().toLowerCase(Locale.ROOT) : "asc";
        if (!"asc".equals(order) && !"desc".equals(order)) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "排序方向只能是 asc 或 desc");
        }
        if (field != null && !SORT_FIELDS.contains(field)) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "不支持的排序字段：" + field);
        }

        LambdaQueryWrapper<Equipment> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(keyword)) {
            String kw = keyword.trim();
            wrapper.and(w -> w.like(Equipment::getEquipmentCode, kw)
                    .or()
                    .like(Equipment::getEquipmentName, kw));
        }
        if (StringUtils.hasText(categoryCode)) {
            wrapper.eq(Equipment::getCategoryCode, categoryCode.trim());
        }
        if (roomId != null) {
            wrapper.eq(Equipment::getRoomId, roomId);
        }
        if (StringUtils.hasText(status)) {
            wrapper.eq(Equipment::getStatus, status.trim());
        }
        if (onlyAvailableRoom) {
            wrapper.exists("SELECT 1 FROM lab_room WHERE lab_room.id = equipment.room_id"
                    + " AND lab_room.status = '可用'");
        }

        if (field == null) {
            wrapper.orderByAsc(Equipment::getId);
        } else {
            SFunction<Equipment, ?> column = resolveSortColumn(field);
            if ("desc".equals(order)) {
                wrapper.orderByDesc(column);
            } else {
                wrapper.orderByAsc(column);
            }
            wrapper.orderByAsc(Equipment::getId);
        }

        Page<Equipment> result = equipmentMapper.selectPage(new Page<>(currentPage, pageSize), wrapper);
        return new PageResult<>(toVOList(result.getRecords()), result.getTotal());
    }

    public EquipmentDetailResponse detail(Long id) {
        Equipment equipment = equipmentMapper.selectById(id);
        if (equipment == null) {
            throw new BusinessException(Result.CODE_NOT_FOUND, "设备不存在");
        }
        EquipmentVO vo = toVO(equipment);
        List<EquipmentBorrow> borrows = equipmentBorrowMapper.selectList(new LambdaQueryWrapper<EquipmentBorrow>()
                .eq(EquipmentBorrow::getEquipmentId, id)
                .eq(EquipmentBorrow::getBorrowStatus, BORROW_STATUS_BORROWING)
                .orderByDesc(EquipmentBorrow::getBorrowTime)
                .orderByDesc(EquipmentBorrow::getId));
        CurrentBorrowResponse currentBorrow = null;
        if (!borrows.isEmpty()) {
            EquipmentBorrow borrow = borrows.get(0);
            SysUser borrower = sysUserMapper.selectById(borrow.getBorrowerId());
            String borrowerName = borrower == null ? null : borrower.getRealName();
            currentBorrow = new CurrentBorrowResponse(borrowerName, borrow.getBorrowTime(), borrow.getDueTime());
        }
        return new EquipmentDetailResponse(vo, currentBorrow);
    }

    @Transactional
    public Equipment create(EquipmentCreateRequest request, String clientIp) {
        LoginUser current = requireCurrentUser();
        String equipmentCode = request.getEquipmentCode().trim();
        validateRoom(request.getRoomId());
        validateCategory(request.getCategoryCode());
        checkEquipmentCodeUnique(equipmentCode, null);

        BigDecimal unitPrice = request.getUnitPrice() == null ? BigDecimal.ZERO : request.getUnitPrice();
        validateUnitPrice(unitPrice);

        Equipment equipment = new Equipment();
        equipment.setEquipmentCode(equipmentCode);
        equipment.setEquipmentName(request.getEquipmentName().trim());
        equipment.setCategoryCode(request.getCategoryCode().trim());
        equipment.setModelSpec(request.getModelSpec());
        equipment.setRoomId(request.getRoomId());
        equipment.setStatus(STATUS_IDLE);
        equipment.setPurchaseDate(request.getPurchaseDate());
        equipment.setUnitPrice(unitPrice);
        equipment.setRemark(request.getRemark());
        try {
            equipmentMapper.insert(equipment);
        } catch (DuplicateKeyException ex) {
            throw new BusinessException(Result.CODE_CONFLICT, "设备编号已存在");
        }

        Equipment saved = equipmentMapper.selectById(equipment.getId());
        operLogService.recordSuccess(current.getUserId(), current.getRealName(), "设备管理", "新增",
                "新增设备 " + equipmentCode + "（" + equipment.getEquipmentName() + "）", clientIp);
        return saved != null ? saved : equipment;
    }

    @Transactional
    public Equipment update(Long id, EquipmentUpdateRequest request, String clientIp) {
        LoginUser current = requireCurrentUser();
        Equipment existing = equipmentMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(Result.CODE_NOT_FOUND, "设备不存在");
        }
        String equipmentCode = request.getEquipmentCode().trim();
        validateRoom(request.getRoomId());
        validateCategory(request.getCategoryCode());
        checkEquipmentCodeUnique(equipmentCode, id);

        BigDecimal unitPrice = request.getUnitPrice() == null ? BigDecimal.ZERO : request.getUnitPrice();
        validateUnitPrice(unitPrice);

        LambdaUpdateWrapper<Equipment> updateWrapper = new LambdaUpdateWrapper<Equipment>()
                .eq(Equipment::getId, id)
                .set(Equipment::getEquipmentCode, equipmentCode)
                .set(Equipment::getEquipmentName, request.getEquipmentName().trim())
                .set(Equipment::getCategoryCode, request.getCategoryCode().trim())
                .set(Equipment::getModelSpec, request.getModelSpec())
                .set(Equipment::getRoomId, request.getRoomId())
                .set(Equipment::getPurchaseDate, request.getPurchaseDate())
                .set(Equipment::getUnitPrice, unitPrice)
                .set(Equipment::getRemark, request.getRemark());
        try {
            equipmentMapper.update(null, updateWrapper);
        } catch (DuplicateKeyException ex) {
            throw new BusinessException(Result.CODE_CONFLICT, "设备编号已存在");
        }

        Equipment updated = equipmentMapper.selectById(id);
        operLogService.recordSuccess(current.getUserId(), current.getRealName(), "设备管理", "修改",
                "修改设备 " + equipmentCode + "（" + request.getEquipmentName().trim() + "）", clientIp);
        return updated;
    }

    @Transactional
    public Equipment updateStatus(Long id, EquipmentStatusRequest request, String clientIp) {
        LoginUser current = requireCurrentUser();
        String status = request.getStatus();
        if (!ALLOWED_STATUS.contains(status)) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "状态只能是在用、闲置、维修、报废");
        }
        Equipment existing = equipmentMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(Result.CODE_NOT_FOUND, "设备不存在");
        }
        if (status.equals(existing.getStatus())) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "设备状态未发生变化");
        }
        LocalDateTime now = LocalDateTime.now();
        int updatedRows = equipmentMapper.update(null, new LambdaUpdateWrapper<Equipment>()
                .eq(Equipment::getId, id)
                .eq(Equipment::getStatus, existing.getStatus())
                .set(Equipment::getStatus, status)
                .notExists("SELECT 1 FROM equipment_borrow WHERE equipment_id = equipment.id"
                        + " AND borrow_status = '借用中'"));
        if (updatedRows == 0) {
            Long activeBorrowCount = equipmentBorrowMapper.selectCount(new LambdaQueryWrapper<EquipmentBorrow>()
                    .eq(EquipmentBorrow::getEquipmentId, id)
                    .eq(EquipmentBorrow::getBorrowStatus, BORROW_STATUS_BORROWING));
            if (activeBorrowCount != null && activeBorrowCount > 0) {
                throw new BusinessException(Result.CODE_CONFLICT, "设备借用中，不能手动改状态");
            }
            throw new BusinessException(Result.CODE_CONFLICT, "设备状态已变化，请刷新后重试");
        }

        EquipmentStatusLog statusLog = new EquipmentStatusLog();
        statusLog.setEquipmentId(id);
        statusLog.setBeforeStatus(existing.getStatus());
        statusLog.setAfterStatus(status);
        statusLog.setChangeReason(request.getChangeReason().trim());
        statusLog.setOperatorId(current.getUserId());
        statusLog.setOperatorName(current.getRealName());
        statusLog.setChangeTime(now);
        equipmentStatusLogMapper.insert(statusLog);

        operLogService.recordSuccess(current.getUserId(), current.getRealName(), "设备管理", "修改状态",
                "设备 " + existing.getEquipmentCode() + " 状态由 " + existing.getStatus() + " 改为 " + status
                        + "，原因：" + request.getChangeReason().trim(), clientIp);
        return equipmentMapper.selectById(id);
    }

    @Transactional
    public void delete(Long id, String clientIp) {
        LoginUser current = requireCurrentUser();
        Equipment existing = equipmentMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(Result.CODE_NOT_FOUND, "设备不存在");
        }
        Long borrowCount = equipmentBorrowMapper.selectCount(new LambdaQueryWrapper<EquipmentBorrow>()
                .eq(EquipmentBorrow::getEquipmentId, id));
        Long statusLogCount = equipmentStatusLogMapper.selectCount(new LambdaQueryWrapper<EquipmentStatusLog>()
                .eq(EquipmentStatusLog::getEquipmentId, id));
        if ((borrowCount != null && borrowCount > 0) || (statusLogCount != null && statusLogCount > 0)) {
            throw new BusinessException(Result.CODE_CONFLICT, "设备已有借用或状态记录，不能删除");
        }
        try {
            equipmentMapper.deleteById(id);
        } catch (DataIntegrityViolationException ex) {
            throw new BusinessException(Result.CODE_CONFLICT, "设备已有借用或状态记录，不能删除");
        }
        operLogService.recordSuccess(current.getUserId(), current.getRealName(), "设备管理", "删除",
                "删除设备 " + existing.getEquipmentCode() + "（" + existing.getEquipmentName() + "）", clientIp);
    }

    public PageResult<EquipmentStatusLog> statusLogs(Long id, Integer page, Integer size) {
        Equipment equipment = equipmentMapper.selectById(id);
        if (equipment == null) {
            throw new BusinessException(Result.CODE_NOT_FOUND, "设备不存在");
        }
        Page<EquipmentStatusLog> result = equipmentStatusLogMapper.selectPage(
                new Page<>(resolvePage(page), resolveSize(size)),
                new LambdaQueryWrapper<EquipmentStatusLog>()
                        .eq(EquipmentStatusLog::getEquipmentId, id)
                        .orderByDesc(EquipmentStatusLog::getChangeTime)
                        .orderByDesc(EquipmentStatusLog::getId));
        return new PageResult<>(result.getRecords(), result.getTotal());
    }

    private List<EquipmentVO> toVOList(List<Equipment> records) {
        if (records.isEmpty()) {
            return List.of();
        }
        Map<String, String> categoryNames = new HashMap<>();
        for (SysDict dict : sysDictMapper.selectList(new LambdaQueryWrapper<SysDict>()
                .eq(SysDict::getDictType, DICT_EQUIPMENT_CATEGORY))) {
            categoryNames.put(dict.getDictCode(), dict.getDictName());
        }
        Set<Long> roomIds = records.stream()
                .map(Equipment::getRoomId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
        Map<Long, String> roomNames = new HashMap<>();
        if (!roomIds.isEmpty()) {
            for (LabRoom room : labRoomMapper.selectBatchIds(roomIds)) {
                roomNames.put(room.getId(), room.getRoomName());
            }
        }
        return records.stream()
                .map(equipment -> new EquipmentVO(equipment,
                        roomNames.get(equipment.getRoomId()),
                        categoryNames.get(equipment.getCategoryCode())))
                .toList();
    }

    private EquipmentVO toVO(Equipment equipment) {
        Map<String, String> categoryNames = new HashMap<>();
        for (SysDict dict : sysDictMapper.selectList(new LambdaQueryWrapper<SysDict>()
                .eq(SysDict::getDictType, DICT_EQUIPMENT_CATEGORY))) {
            categoryNames.put(dict.getDictCode(), dict.getDictName());
        }
        LabRoom room = equipment.getRoomId() == null ? null : labRoomMapper.selectById(equipment.getRoomId());
        return new EquipmentVO(equipment,
                room == null ? null : room.getRoomName(),
                categoryNames.get(equipment.getCategoryCode()));
    }

    private SFunction<Equipment, ?> resolveSortColumn(String field) {
        return switch (field) {
            case "equipmentCode" -> Equipment::getEquipmentCode;
            case "purchaseDate" -> Equipment::getPurchaseDate;
            case "unitPrice" -> Equipment::getUnitPrice;
            default -> Equipment::getCreatedAt;
        };
    }

    private void validateRoom(Long roomId) {
        if (labRoomMapper.selectById(roomId) == null) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "实训室不存在");
        }
    }

    private void validateCategory(String categoryCode) {
        Long count = sysDictMapper.selectCount(new LambdaQueryWrapper<SysDict>()
                .eq(SysDict::getDictType, DICT_EQUIPMENT_CATEGORY)
                .eq(SysDict::getDictCode, categoryCode.trim())
                .eq(SysDict::getStatus, 1));
        if (count == null || count == 0) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "设备类别不存在或已停用");
        }
    }

    private void validateUnitPrice(BigDecimal unitPrice) {
        if (unitPrice.compareTo(BigDecimal.ZERO) < 0) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "单价不能小于0");
        }
    }

    private void checkEquipmentCodeUnique(String equipmentCode, Long excludeId) {
        LambdaQueryWrapper<Equipment> wrapper = new LambdaQueryWrapper<Equipment>()
                .eq(Equipment::getEquipmentCode, equipmentCode);
        if (excludeId != null) {
            wrapper.ne(Equipment::getId, excludeId);
        }
        Long count = equipmentMapper.selectCount(wrapper);
        if (count != null && count > 0) {
            throw new BusinessException(Result.CODE_CONFLICT, "设备编号已存在");
        }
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
