package com.lab.management.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.lab.management.common.BusinessException;
import com.lab.management.common.PageResult;
import com.lab.management.common.Result;
import com.lab.management.dto.AssetInventoryCreateRequest;
import com.lab.management.dto.AssetInventoryVO;
import com.lab.management.entity.AssetInventory;
import com.lab.management.entity.FixedAsset;
import com.lab.management.mapper.AssetInventoryMapper;
import com.lab.management.mapper.FixedAssetMapper;
import com.lab.management.security.LoginUser;
import com.lab.management.security.UserContext;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class AssetInventoryService {

    private static final int DEFAULT_PAGE = 1;
    private static final int DEFAULT_SIZE = 10;
    private static final int MIN_SIZE = 1;
    private static final int MAX_SIZE = 100;

    private static final Set<String> ALLOWED_RESULTS = Set.of("正常", "盘盈", "盘亏", "损毁");
    private static final DateTimeFormatter INVENTORY_NO_TIME_FORMAT = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
    private static final int INVENTORY_NO_MAX_ATTEMPTS = 3;

    private final AssetInventoryMapper assetInventoryMapper;
    private final FixedAssetMapper fixedAssetMapper;
    private final OperLogService operLogService;

    public AssetInventoryService(AssetInventoryMapper assetInventoryMapper,
                                 FixedAssetMapper fixedAssetMapper,
                                 OperLogService operLogService) {
        this.assetInventoryMapper = assetInventoryMapper;
        this.fixedAssetMapper = fixedAssetMapper;
        this.operLogService = operLogService;
    }

    public PageResult<AssetInventoryVO> page(String keyword, String inventoryResult,
                                             LocalDate startDate, LocalDate endDate,
                                             Integer page, Integer size) {
        int currentPage = resolvePage(page);
        int pageSize = resolveSize(size);
        LambdaQueryWrapper<AssetInventory> wrapper = new LambdaQueryWrapper<>();

        if (StringUtils.hasText(inventoryResult)) {
            String result = inventoryResult.trim();
            if (!ALLOWED_RESULTS.contains(result)) {
                throw new BusinessException(Result.CODE_BAD_REQUEST, "盘点结果只能是正常、盘盈、盘亏、损毁");
            }
            wrapper.eq(AssetInventory::getInventoryResult, result);
        }
        if (StringUtils.hasText(keyword)) {
            String kw = keyword.trim();
            List<Long> assetIds = fixedAssetMapper.selectList(new LambdaQueryWrapper<FixedAsset>()
                            .select(FixedAsset::getId)
                            .and(w -> w.like(FixedAsset::getAssetCode, kw)
                                    .or()
                                    .like(FixedAsset::getAssetName, kw)))
                    .stream()
                    .map(FixedAsset::getId)
                    .toList();
            if (assetIds.isEmpty()) {
                return new PageResult<>(List.of(), 0);
            }
            wrapper.in(AssetInventory::getAssetId, assetIds);
        }
        if (startDate != null) {
            wrapper.ge(AssetInventory::getInventoryDate, startDate);
        }
        if (endDate != null) {
            wrapper.le(AssetInventory::getInventoryDate, endDate);
        }
        wrapper.orderByDesc(AssetInventory::getInventoryDate)
                .orderByDesc(AssetInventory::getId);

        Page<AssetInventory> result = assetInventoryMapper.selectPage(
                new Page<>(currentPage, pageSize), wrapper);
        return new PageResult<>(toVOList(result.getRecords()), result.getTotal());
    }

    public List<AssetInventoryVO> listByAsset(Long assetId) {
        List<AssetInventory> records = assetInventoryMapper.selectList(
                new LambdaQueryWrapper<AssetInventory>()
                        .eq(AssetInventory::getAssetId, assetId)
                        .orderByDesc(AssetInventory::getInventoryDate)
                        .orderByDesc(AssetInventory::getId));
        return toVOList(records);
    }

    @Transactional
    public AssetInventoryVO create(AssetInventoryCreateRequest request, String clientIp) {
        LoginUser current = requireCurrentUser();
        LocalDate today = LocalDate.now();
        if (request.getInventoryDate() == null || request.getInventoryDate().isAfter(today)) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "盘点日期不能晚于今天");
        }
        String inventoryResult = request.getInventoryResult() == null
                ? null
                : request.getInventoryResult().trim();
        if (inventoryResult == null || !ALLOWED_RESULTS.contains(inventoryResult)) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "盘点结果只能是正常、盘盈、盘亏、损毁");
        }
        FixedAsset asset = fixedAssetMapper.selectById(request.getAssetId());
        if (asset == null) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "资产不存在");
        }

        LocalDateTime now = LocalDateTime.now();
        AssetInventory inventory = new AssetInventory();
        inventory.setAssetId(asset.getId());
        inventory.setInventoryDate(request.getInventoryDate());
        inventory.setInventoryResult(inventoryResult);
        inventory.setInspectorId(current.getUserId());
        inventory.setInspectorName(current.getRealName());
        inventory.setRemark(trimToNull(request.getRemark()));

        boolean inserted = false;
        for (int attempt = 0; attempt < INVENTORY_NO_MAX_ATTEMPTS && !inserted; attempt++) {
            inventory.setId(null);
            inventory.setInventoryNo(generateInventoryNo(now));
            try {
                assetInventoryMapper.insert(inventory);
                inserted = true;
            } catch (DuplicateKeyException ex) {
                // 盘点单号撞上唯一键，重新生成后重试
            }
        }
        if (!inserted) {
            throw new BusinessException(Result.CODE_CONFLICT, "盘点单号生成失败，请重试");
        }

        AssetInventory saved = assetInventoryMapper.selectById(inventory.getId());
        operLogService.recordSuccess(current.getUserId(), current.getRealName(), "固定资产管理", "新增盘点",
                "登记盘点资产 " + asset.getAssetCode() + "（" + asset.getAssetName() + "），盘点单 "
                        + saved.getInventoryNo() + "，盘点结果 " + inventoryResult, clientIp);
        return new AssetInventoryVO(saved, asset);
    }

    private List<AssetInventoryVO> toVOList(List<AssetInventory> records) {
        if (records.isEmpty()) {
            return List.of();
        }
        Set<Long> assetIds = new HashSet<>();
        for (AssetInventory record : records) {
            if (record.getAssetId() != null) {
                assetIds.add(record.getAssetId());
            }
        }
        Map<Long, FixedAsset> assetMap = new HashMap<>();
        if (!assetIds.isEmpty()) {
            for (FixedAsset asset : fixedAssetMapper.selectByIds(assetIds)) {
                assetMap.put(asset.getId(), asset);
            }
        }
        return records.stream()
                .map(record -> new AssetInventoryVO(record, assetMap.get(record.getAssetId())))
                .toList();
    }

    private String generateInventoryNo(LocalDateTime now) {
        int random = ThreadLocalRandom.current().nextInt(1000);
        return "PD" + now.format(INVENTORY_NO_TIME_FORMAT) + String.format("%03d", random);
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
