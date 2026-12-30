package com.lab.management.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.core.toolkit.support.SFunction;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.lab.management.common.BusinessException;
import com.lab.management.common.PageResult;
import com.lab.management.common.Result;
import com.lab.management.dto.EquipmentItemResponse;
import com.lab.management.dto.LabRoomCreateRequest;
import com.lab.management.dto.LabRoomDetailResponse;
import com.lab.management.dto.LabRoomUpdateRequest;
import com.lab.management.entity.Equipment;
import com.lab.management.entity.LabRoom;
import com.lab.management.mapper.EquipmentMapper;
import com.lab.management.mapper.LabRoomMapper;
import com.lab.management.security.LoginUser;
import com.lab.management.security.UserContext;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class LabRoomService {

    private static final int DEFAULT_PAGE = 1;
    private static final int DEFAULT_SIZE = 10;
    private static final int MIN_SIZE = 1;
    private static final int MAX_SIZE = 100;

    private static final String DEFAULT_STATUS = "可用";
    private static final Set<String> ALLOWED_STATUS = Set.of("可用", "维修", "停用");
    private static final Set<String> SORT_FIELDS = Set.of("roomCode", "floorNo", "capacity", "createdAt");

    private final LabRoomMapper labRoomMapper;
    private final EquipmentMapper equipmentMapper;
    private final OperLogService operLogService;

    public LabRoomService(LabRoomMapper labRoomMapper,
                          EquipmentMapper equipmentMapper,
                          OperLogService operLogService) {
        this.labRoomMapper = labRoomMapper;
        this.equipmentMapper = equipmentMapper;
        this.operLogService = operLogService;
    }

    public PageResult<LabRoom> page(String roomName, String floorNo, Integer minCapacity, String status,
                                    Integer page, Integer size, String sortField, String sortOrder) {
        int currentPage = (page == null || page < DEFAULT_PAGE) ? DEFAULT_PAGE : page;
        int pageSize;
        if (size == null) {
            pageSize = DEFAULT_SIZE;
        } else {
            pageSize = Math.max(MIN_SIZE, Math.min(MAX_SIZE, size));
        }

        String field = StringUtils.hasText(sortField) ? sortField.trim() : null;
        String order = StringUtils.hasText(sortOrder) ? sortOrder.trim().toLowerCase(Locale.ROOT) : "asc";
        if (!"asc".equals(order) && !"desc".equals(order)) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "排序方向只能是 asc 或 desc");
        }
        if (field != null && !SORT_FIELDS.contains(field)) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "不支持的排序字段：" + field);
        }

        LambdaQueryWrapper<LabRoom> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(roomName)) {
            String keyword = roomName.trim();
            wrapper.and(w -> w.like(LabRoom::getRoomName, keyword)
                    .or()
                    .like(LabRoom::getRoomCode, keyword));
        }
        if (StringUtils.hasText(floorNo)) {
            wrapper.eq(LabRoom::getFloorNo, floorNo.trim());
        }
        if (minCapacity != null) {
            wrapper.ge(LabRoom::getCapacity, minCapacity);
        }
        if (StringUtils.hasText(status)) {
            wrapper.eq(LabRoom::getStatus, status.trim());
        }

        if (field == null) {
            wrapper.orderByAsc(LabRoom::getId);
        } else {
            SFunction<LabRoom, ?> column = resolveSortColumn(field);
            if ("desc".equals(order)) {
                wrapper.orderByDesc(column);
            } else {
                wrapper.orderByAsc(column);
            }
            wrapper.orderByAsc(LabRoom::getId);
        }

        Page<LabRoom> result = labRoomMapper.selectPage(new Page<>(currentPage, pageSize), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal());
    }

    public LabRoomDetailResponse detail(Long id) {
        LabRoom room = labRoomMapper.selectById(id);
        if (room == null) {
            throw new BusinessException(Result.CODE_NOT_FOUND, "实训室不存在");
        }
        List<Equipment> equipments = equipmentMapper.selectList(new LambdaQueryWrapper<Equipment>()
                .eq(Equipment::getRoomId, id)
                .orderByAsc(Equipment::getId));
        List<EquipmentItemResponse> devices = equipments.stream()
                .map(equipment -> new EquipmentItemResponse(
                        equipment.getEquipmentCode(), equipment.getEquipmentName(), equipment.getStatus()))
                .toList();
        return new LabRoomDetailResponse(room.getId(), room.getRoomCode(), room.getRoomName(),
                room.getBuilding(), room.getFloorNo(), room.getCapacity(), room.getStatus(),
                room.getOccupancyInfo(), room.getRemark(), room.getCreatedAt(), room.getUpdatedAt(), devices);
    }

    @Transactional
    public LabRoom create(LabRoomCreateRequest request, String clientIp) {
        LoginUser current = requireCurrentUser();

        String status = StringUtils.hasText(request.getStatus())
                ? request.getStatus().trim()
                : DEFAULT_STATUS;
        if (!ALLOWED_STATUS.contains(status)) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "状态只能是可用、维修、停用");
        }
        String roomCode = request.getRoomCode().trim();
        checkRoomCodeUnique(roomCode, null);

        LabRoom room = new LabRoom();
        room.setRoomCode(roomCode);
        room.setRoomName(request.getRoomName().trim());
        room.setBuilding(request.getBuilding());
        room.setFloorNo(request.getFloorNo().trim());
        room.setCapacity(request.getCapacity());
        room.setStatus(status);
        room.setOccupancyInfo(request.getOccupancyInfo());
        room.setRemark(request.getRemark());
        try {
            labRoomMapper.insert(room);
        } catch (DuplicateKeyException ex) {
            throw new BusinessException(Result.CODE_CONFLICT, "实训室编号已存在");
        }

        LabRoom saved = labRoomMapper.selectById(room.getId());
        operLogService.recordSuccess(current.getUserId(), current.getRealName(), "实训室管理", "新增",
                "新增实训室 " + room.getRoomCode() + "（" + room.getRoomName() + "）", clientIp);
        return saved != null ? saved : room;
    }

    @Transactional
    public LabRoom update(Long id, LabRoomUpdateRequest request, String clientIp) {
        LoginUser current = requireCurrentUser();
        LabRoom existing = labRoomMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(Result.CODE_NOT_FOUND, "实训室不存在");
        }
        String roomCode = request.getRoomCode().trim();
        checkRoomCodeUnique(roomCode, id);

        LambdaUpdateWrapper<LabRoom> updateWrapper = new LambdaUpdateWrapper<LabRoom>()
                .eq(LabRoom::getId, id)
                .set(LabRoom::getRoomCode, roomCode)
                .set(LabRoom::getRoomName, request.getRoomName().trim())
                .set(LabRoom::getBuilding, request.getBuilding())
                .set(LabRoom::getFloorNo, request.getFloorNo().trim())
                .set(LabRoom::getCapacity, request.getCapacity())
                .set(LabRoom::getOccupancyInfo, request.getOccupancyInfo())
                .set(LabRoom::getRemark, request.getRemark());
        try {
            labRoomMapper.update(null, updateWrapper);
        } catch (DuplicateKeyException ex) {
            throw new BusinessException(Result.CODE_CONFLICT, "实训室编号已存在");
        }

        LabRoom updated = labRoomMapper.selectById(id);
        operLogService.recordSuccess(current.getUserId(), current.getRealName(), "实训室管理", "修改",
                "修改实训室 " + roomCode + "（" + request.getRoomName().trim() + "）", clientIp);
        return updated;
    }

    @Transactional
    public LabRoom updateStatus(Long id, String status, String clientIp) {
        LoginUser current = requireCurrentUser();
        if (!ALLOWED_STATUS.contains(status)) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "状态只能是可用、维修、停用");
        }
        LabRoom existing = labRoomMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(Result.CODE_NOT_FOUND, "实训室不存在");
        }
        labRoomMapper.update(null, new LambdaUpdateWrapper<LabRoom>()
                .eq(LabRoom::getId, id)
                .set(LabRoom::getStatus, status));

        LabRoom updated = labRoomMapper.selectById(id);
        operLogService.recordSuccess(current.getUserId(), current.getRealName(), "实训室管理", "修改状态",
                "实训室 " + existing.getRoomCode() + " 状态由 " + existing.getStatus() + " 改为 " + status, clientIp);
        return updated;
    }

    @Transactional
    public void delete(Long id, String clientIp) {
        LoginUser current = requireCurrentUser();
        LabRoom existing = labRoomMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(Result.CODE_NOT_FOUND, "实训室不存在");
        }
        Long equipmentCount = equipmentMapper.selectCount(
                new LambdaQueryWrapper<Equipment>().eq(Equipment::getRoomId, id));
        if (equipmentCount != null && equipmentCount > 0) {
            throw new BusinessException(Result.CODE_CONFLICT, "实训室下还有设备，不能删除");
        }
        try {
            labRoomMapper.deleteById(id);
        } catch (DataIntegrityViolationException ex) {
            throw new BusinessException(Result.CODE_CONFLICT, "实训室下还有设备，不能删除");
        }
        operLogService.recordSuccess(current.getUserId(), current.getRealName(), "实训室管理", "删除",
                "删除实训室 " + existing.getRoomCode() + "（" + existing.getRoomName() + "）", clientIp);
    }

    private SFunction<LabRoom, ?> resolveSortColumn(String field) {
        return switch (field) {
            case "roomCode" -> LabRoom::getRoomCode;
            case "floorNo" -> LabRoom::getFloorNo;
            case "capacity" -> LabRoom::getCapacity;
            default -> LabRoom::getCreatedAt;
        };
    }

    private void checkRoomCodeUnique(String roomCode, Long excludeId) {
        LambdaQueryWrapper<LabRoom> wrapper = new LambdaQueryWrapper<LabRoom>()
                .eq(LabRoom::getRoomCode, roomCode);
        if (excludeId != null) {
            wrapper.ne(LabRoom::getId, excludeId);
        }
        Long count = labRoomMapper.selectCount(wrapper);
        if (count != null && count > 0) {
            throw new BusinessException(Result.CODE_CONFLICT, "实训室编号已存在");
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
