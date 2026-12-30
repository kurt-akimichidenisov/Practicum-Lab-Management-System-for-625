package com.lab.management.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.core.toolkit.support.SFunction;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.lab.management.common.BusinessException;
import com.lab.management.common.PageResult;
import com.lab.management.common.Result;
import com.lab.management.dto.BorrowCreateRequest;
import com.lab.management.dto.BorrowVO;
import com.lab.management.entity.Equipment;
import com.lab.management.entity.EquipmentBorrow;
import com.lab.management.entity.EquipmentStatusLog;
import com.lab.management.entity.LabRoom;
import com.lab.management.entity.SysUser;
import com.lab.management.mapper.EquipmentBorrowMapper;
import com.lab.management.mapper.EquipmentMapper;
import com.lab.management.mapper.EquipmentStatusLogMapper;
import com.lab.management.mapper.LabRoomMapper;
import com.lab.management.mapper.SysUserMapper;
import com.lab.management.security.LoginUser;
import com.lab.management.security.UserContext;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class BorrowService {

    private static final int DEFAULT_PAGE = 1;
    private static final int DEFAULT_SIZE = 10;
    private static final int MIN_SIZE = 1;
    private static final int MAX_SIZE = 100;

    private static final String ROLE_LAB_ADMIN = "LAB_ADMIN";
    private static final String EQUIPMENT_STATUS_IDLE = "闲置";
    private static final String EQUIPMENT_STATUS_IN_USE = "在用";
    private static final String BORROW_STATUS_BORROWING = "借用中";
    private static final String BORROW_STATUS_RETURNED = "已归还";
    private static final String ROOM_STATUS_AVAILABLE = "可用";
    private static final Set<String> SORT_FIELDS = Set.of("borrowTime", "dueTime", "returnTime");
    private static final DateTimeFormatter BORROW_NO_TIME_FORMAT = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
    private static final int BORROW_NO_MAX_ATTEMPTS = 3;

    private final EquipmentBorrowMapper equipmentBorrowMapper;
    private final EquipmentMapper equipmentMapper;
    private final EquipmentStatusLogMapper equipmentStatusLogMapper;
    private final SysUserMapper sysUserMapper;
    private final LabRoomMapper labRoomMapper;
    private final OperLogService operLogService;

    public BorrowService(EquipmentBorrowMapper equipmentBorrowMapper,
                         EquipmentMapper equipmentMapper,
                         EquipmentStatusLogMapper equipmentStatusLogMapper,
                         SysUserMapper sysUserMapper,
                         LabRoomMapper labRoomMapper,
                         OperLogService operLogService) {
        this.equipmentBorrowMapper = equipmentBorrowMapper;
        this.equipmentMapper = equipmentMapper;
        this.equipmentStatusLogMapper = equipmentStatusLogMapper;
        this.sysUserMapper = sysUserMapper;
        this.labRoomMapper = labRoomMapper;
        this.operLogService = operLogService;
    }

    public PageResult<BorrowVO> page(String keyword, String borrowStatus, Boolean overdue,
                                     Integer page, Integer size, String sortField, String sortOrder) {
        LoginUser current = requireCurrentUser();
        int currentPage = resolvePage(page);
        int pageSize = resolveSize(size);
        String field = StringUtils.hasText(sortField) ? sortField.trim() : null;
        String order = StringUtils.hasText(sortOrder)
                ? sortOrder.trim().toLowerCase(Locale.ROOT)
                : "desc";
        if (!"asc".equals(order) && !"desc".equals(order)) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "排序方向只能是 asc 或 desc");
        }
        if (field != null && !SORT_FIELDS.contains(field)) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "不支持的排序字段：" + field);
        }

        LambdaQueryWrapper<EquipmentBorrow> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(keyword)) {
            String kw = keyword.trim();
            List<Long> equipmentIds = equipmentMapper.selectList(new LambdaQueryWrapper<Equipment>()
                            .select(Equipment::getId)
                            .like(Equipment::getEquipmentCode, kw))
                    .stream()
                    .map(Equipment::getId)
                    .toList();
            if (equipmentIds.isEmpty()) {
                wrapper.like(EquipmentBorrow::getBorrowNo, kw);
            } else {
                wrapper.and(w -> w.like(EquipmentBorrow::getBorrowNo, kw)
                        .or()
                        .in(EquipmentBorrow::getEquipmentId, equipmentIds));
            }
        }
        if (StringUtils.hasText(borrowStatus)) {
            String status = borrowStatus.trim();
            if (!BORROW_STATUS_BORROWING.equals(status) && !BORROW_STATUS_RETURNED.equals(status)) {
                throw new BusinessException(Result.CODE_BAD_REQUEST, "借用状态只能是借用中或已归还");
            }
            wrapper.eq(EquipmentBorrow::getBorrowStatus, status);
        }
        LocalDateTime now = LocalDateTime.now();
        if (Boolean.TRUE.equals(overdue)) {
            wrapper.eq(EquipmentBorrow::getBorrowStatus, BORROW_STATUS_BORROWING)
                    .lt(EquipmentBorrow::getDueTime, now);
        } else if (Boolean.FALSE.equals(overdue)) {
            wrapper.and(w -> w.ne(EquipmentBorrow::getBorrowStatus, BORROW_STATUS_BORROWING)
                    .or()
                    .ge(EquipmentBorrow::getDueTime, now));
        }
        if (!current.hasRole(ROLE_LAB_ADMIN)) {
            wrapper.eq(EquipmentBorrow::getBorrowerId, current.getUserId());
        }

        SFunction<EquipmentBorrow, ?> column = field == null
                ? EquipmentBorrow::getBorrowTime
                : resolveSortColumn(field);
        if ("desc".equals(order)) {
            wrapper.orderByDesc(column);
        } else {
            wrapper.orderByAsc(column);
        }
        wrapper.orderByDesc(EquipmentBorrow::getId);

        Page<EquipmentBorrow> result = equipmentBorrowMapper.selectPage(
                new Page<>(currentPage, pageSize), wrapper);
        return new PageResult<>(toVOList(result.getRecords(), now), result.getTotal());
    }

    @Transactional
    public BorrowVO create(BorrowCreateRequest request, String clientIp) {
        LoginUser current = requireCurrentUser();
        LocalDateTime now = LocalDateTime.now();
        if (request.getDueTime() == null || !request.getDueTime().isAfter(now)) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "应还时间必须晚于当前时间");
        }

        SysUser borrower = resolveBorrower(request.getBorrowerUsername(), current);

        int equipmentUpdated = equipmentMapper.update(null, new LambdaUpdateWrapper<Equipment>()
                .eq(Equipment::getId, request.getEquipmentId())
                .eq(Equipment::getStatus, EQUIPMENT_STATUS_IDLE)
                .exists("SELECT 1 FROM lab_room WHERE lab_room.id = equipment.room_id"
                        + " AND lab_room.status = '可用'")
                .set(Equipment::getStatus, EQUIPMENT_STATUS_IN_USE));
        if (equipmentUpdated == 0) {
            Equipment existing = equipmentMapper.selectById(request.getEquipmentId());
            if (existing != null) {
                LabRoom room = existing.getRoomId() == null
                        ? null
                        : labRoomMapper.selectById(existing.getRoomId());
                if (room == null || !ROOM_STATUS_AVAILABLE.equals(room.getStatus())) {
                    throw new BusinessException(Result.CODE_CONFLICT, "所在实训室不可用，不能借用");
                }
            }
            throw new BusinessException(Result.CODE_CONFLICT, "设备不是闲置状态，不能借用");
        }
        Equipment equipment = equipmentMapper.selectById(request.getEquipmentId());

        EquipmentBorrow borrow = new EquipmentBorrow();
        borrow.setEquipmentId(request.getEquipmentId());
        borrow.setBorrowerId(borrower.getId());
        borrow.setHandlerId(current.getUserId());
        borrow.setBorrowTime(now);
        borrow.setDueTime(request.getDueTime());
        borrow.setBorrowStatus(BORROW_STATUS_BORROWING);
        borrow.setPurpose(trimToNull(request.getPurpose()));
        borrow.setRemark(trimToNull(request.getRemark()));

        boolean inserted = false;
        for (int attempt = 0; attempt < BORROW_NO_MAX_ATTEMPTS && !inserted; attempt++) {
            borrow.setId(null);
            borrow.setBorrowNo(generateBorrowNo(now));
            try {
                equipmentBorrowMapper.insert(borrow);
                inserted = true;
            } catch (DuplicateKeyException ex) {
                // 借用单号撞上唯一键，重新生成后重试
            }
        }
        if (!inserted) {
            throw new BusinessException(Result.CODE_CONFLICT, "借用单号生成失败，请重试");
        }

        String borrowNo = borrow.getBorrowNo();
        EquipmentStatusLog statusLog = new EquipmentStatusLog();
        statusLog.setEquipmentId(request.getEquipmentId());
        statusLog.setBeforeStatus(EQUIPMENT_STATUS_IDLE);
        statusLog.setAfterStatus(EQUIPMENT_STATUS_IN_USE);
        statusLog.setChangeReason("借用登记 " + borrowNo);
        statusLog.setOperatorId(current.getUserId());
        statusLog.setOperatorName(current.getRealName());
        statusLog.setChangeTime(now);
        equipmentStatusLogMapper.insert(statusLog);

        String equipmentLabel = equipment == null
                ? String.valueOf(request.getEquipmentId())
                : equipment.getEquipmentCode() + "（" + equipment.getEquipmentName() + "）";
        operLogService.recordSuccess(current.getUserId(), current.getRealName(), "设备管理", "借用",
                "登记借用设备 " + equipmentLabel + "，借用单 " + borrowNo
                        + "，借用人 " + borrower.getRealName(), clientIp);
        return toVOList(List.of(borrow), now).get(0);
    }

    @Transactional
    public BorrowVO returnBorrow(Long id, String clientIp) {
        LoginUser current = requireCurrentUser();
        EquipmentBorrow existing = equipmentBorrowMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(Result.CODE_NOT_FOUND, "借用记录不存在");
        }
        if (!current.hasRole(ROLE_LAB_ADMIN)
                && !Objects.equals(existing.getBorrowerId(), current.getUserId())) {
            throw new BusinessException(Result.CODE_FORBIDDEN, "无权归还他人的借用记录");
        }

        LocalDateTime now = LocalDateTime.now();
        int borrowUpdated = equipmentBorrowMapper.update(null, new LambdaUpdateWrapper<EquipmentBorrow>()
                .eq(EquipmentBorrow::getId, id)
                .eq(EquipmentBorrow::getBorrowStatus, BORROW_STATUS_BORROWING)
                .set(EquipmentBorrow::getBorrowStatus, BORROW_STATUS_RETURNED)
                .set(EquipmentBorrow::getReturnTime, now));
        if (borrowUpdated == 0) {
            throw new BusinessException(Result.CODE_CONFLICT, "该借用已归还");
        }

        int equipmentUpdated = equipmentMapper.update(null, new LambdaUpdateWrapper<Equipment>()
                .eq(Equipment::getId, existing.getEquipmentId())
                .eq(Equipment::getStatus, EQUIPMENT_STATUS_IN_USE)
                .set(Equipment::getStatus, EQUIPMENT_STATUS_IDLE));
        if (equipmentUpdated == 0) {
            throw new BusinessException(Result.CODE_CONFLICT, "设备状态异常，不能归还");
        }

        EquipmentStatusLog statusLog = new EquipmentStatusLog();
        statusLog.setEquipmentId(existing.getEquipmentId());
        statusLog.setBeforeStatus(EQUIPMENT_STATUS_IN_USE);
        statusLog.setAfterStatus(EQUIPMENT_STATUS_IDLE);
        statusLog.setChangeReason("借用归还 " + existing.getBorrowNo());
        statusLog.setOperatorId(current.getUserId());
        statusLog.setOperatorName(current.getRealName());
        statusLog.setChangeTime(now);
        equipmentStatusLogMapper.insert(statusLog);

        Equipment equipment = equipmentMapper.selectById(existing.getEquipmentId());
        SysUser borrower = sysUserMapper.selectById(existing.getBorrowerId());
        String equipmentLabel = equipment == null
                ? String.valueOf(existing.getEquipmentId())
                : equipment.getEquipmentCode() + "（" + equipment.getEquipmentName() + "）";
        String borrowerName = borrower == null ? "" : borrower.getRealName();
        operLogService.recordSuccess(current.getUserId(), current.getRealName(), "设备管理", "归还",
                "归还设备 " + equipmentLabel + "，借用单 " + existing.getBorrowNo()
                        + "，借用人 " + borrowerName, clientIp);

        EquipmentBorrow updated = equipmentBorrowMapper.selectById(id);
        return toVOList(List.of(updated), now).get(0);
    }

    private SysUser resolveBorrower(String borrowerUsername, LoginUser current) {
        if (current.hasRole(ROLE_LAB_ADMIN) && StringUtils.hasText(borrowerUsername)) {
            SysUser borrower = sysUserMapper.selectOne(new LambdaQueryWrapper<SysUser>()
                    .eq(SysUser::getUsername, borrowerUsername.trim())
                    .eq(SysUser::getStatus, 1));
            if (borrower == null) {
                throw new BusinessException(Result.CODE_BAD_REQUEST, "借用用户不存在或已停用");
            }
            return borrower;
        }
        SysUser self = sysUserMapper.selectById(current.getUserId());
        if (self == null) {
            throw new BusinessException(Result.CODE_UNAUTHORIZED, "未登录或登录已失效");
        }
        return self;
    }

    private List<BorrowVO> toVOList(List<EquipmentBorrow> records, LocalDateTime now) {
        if (records.isEmpty()) {
            return List.of();
        }
        Set<Long> equipmentIds = new HashSet<>();
        Set<Long> userIds = new HashSet<>();
        for (EquipmentBorrow record : records) {
            if (record.getEquipmentId() != null) {
                equipmentIds.add(record.getEquipmentId());
            }
            if (record.getBorrowerId() != null) {
                userIds.add(record.getBorrowerId());
            }
            if (record.getHandlerId() != null) {
                userIds.add(record.getHandlerId());
            }
        }
        Map<Long, Equipment> equipmentMap = new HashMap<>();
        if (!equipmentIds.isEmpty()) {
            for (Equipment equipment : equipmentMapper.selectBatchIds(equipmentIds)) {
                equipmentMap.put(equipment.getId(), equipment);
            }
        }
        Map<Long, String> userNames = new HashMap<>();
        if (!userIds.isEmpty()) {
            for (SysUser user : sysUserMapper.selectBatchIds(userIds)) {
                userNames.put(user.getId(), user.getRealName());
            }
        }
        return records.stream()
                .map(record -> {
                    boolean overdue = BORROW_STATUS_BORROWING.equals(record.getBorrowStatus())
                            && record.getDueTime() != null
                            && record.getDueTime().isBefore(now);
                    return new BorrowVO(record, equipmentMap.get(record.getEquipmentId()),
                            userNames.get(record.getBorrowerId()), userNames.get(record.getHandlerId()),
                            overdue);
                })
                .toList();
    }

    private SFunction<EquipmentBorrow, ?> resolveSortColumn(String field) {
        return switch (field) {
            case "borrowTime" -> EquipmentBorrow::getBorrowTime;
            case "dueTime" -> EquipmentBorrow::getDueTime;
            default -> EquipmentBorrow::getReturnTime;
        };
    }

    private String generateBorrowNo(LocalDateTime now) {
        int random = ThreadLocalRandom.current().nextInt(1000);
        return "BR" + now.format(BORROW_NO_TIME_FORMAT) + String.format("%03d", random);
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
