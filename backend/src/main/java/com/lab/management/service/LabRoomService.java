package com.lab.management.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.lab.management.common.PageResult;
import com.lab.management.entity.LabRoom;
import com.lab.management.mapper.LabRoomMapper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class LabRoomService {

    private static final int DEFAULT_PAGE = 1;
    private static final int DEFAULT_SIZE = 10;
    private static final int MIN_SIZE = 1;
    private static final int MAX_SIZE = 100;

    private final LabRoomMapper labRoomMapper;

    public LabRoomService(LabRoomMapper labRoomMapper) {
        this.labRoomMapper = labRoomMapper;
    }

    public PageResult<LabRoom> page(String roomName, String floorNo, Integer minCapacity, String status,
                                    Integer page, Integer size) {
        int currentPage = (page == null || page < DEFAULT_PAGE) ? DEFAULT_PAGE : page;
        int pageSize;
        if (size == null) {
            pageSize = DEFAULT_SIZE;
        } else {
            pageSize = Math.max(MIN_SIZE, Math.min(MAX_SIZE, size));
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
        wrapper.orderByAsc(LabRoom::getId);

        Page<LabRoom> result = labRoomMapper.selectPage(new Page<>(currentPage, pageSize), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal());
    }
}
