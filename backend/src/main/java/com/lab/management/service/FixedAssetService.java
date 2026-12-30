package com.lab.management.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.core.toolkit.support.SFunction;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.lab.management.common.BusinessException;
import com.lab.management.common.PageResult;
import com.lab.management.common.Result;
import com.lab.management.dto.AssetInventoryVO;
import com.lab.management.dto.FixedAssetDetailResponse;
import com.lab.management.dto.FixedAssetRequest;
import com.lab.management.dto.FixedAssetStatisticsResponse;
import com.lab.management.dto.FixedAssetStatisticsResponse.CategoryStat;
import com.lab.management.dto.FixedAssetStatisticsResponse.DepartmentStat;
import com.lab.management.dto.FixedAssetStatisticsResponse.YearStat;
import com.lab.management.dto.FixedAssetVO;
import com.lab.management.entity.AssetInventory;
import com.lab.management.entity.FixedAsset;
import com.lab.management.entity.LabRoom;
import com.lab.management.entity.SysDict;
import com.lab.management.mapper.AssetInventoryMapper;
import com.lab.management.mapper.FixedAssetMapper;
import com.lab.management.mapper.LabRoomMapper;
import com.lab.management.mapper.SysDictMapper;
import com.lab.management.security.LoginUser;
import com.lab.management.security.UserContext;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.Period;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

@Service
public class FixedAssetService {

    private static final int DEFAULT_PAGE = 1;
    private static final int DEFAULT_SIZE = 10;
    private static final int MIN_SIZE = 1;
    private static final int MAX_SIZE = 100;

    private static final String DICT_ASSET_CATEGORY = "asset_category";
    private static final int DEFAULT_USEFUL_LIFE_YEARS = 5;
    private static final Set<String> SORT_FIELDS = Set.of("assetCode", "purchaseDate", "originalValue", "createdAt");

    private final FixedAssetMapper fixedAssetMapper;
    private final AssetInventoryMapper assetInventoryMapper;
    private final LabRoomMapper labRoomMapper;
    private final SysDictMapper sysDictMapper;
    private final AssetInventoryService assetInventoryService;
    private final OperLogService operLogService;

    public FixedAssetService(FixedAssetMapper fixedAssetMapper,
                             AssetInventoryMapper assetInventoryMapper,
                             LabRoomMapper labRoomMapper,
                             SysDictMapper sysDictMapper,
                             AssetInventoryService assetInventoryService,
                             OperLogService operLogService) {
        this.fixedAssetMapper = fixedAssetMapper;
        this.assetInventoryMapper = assetInventoryMapper;
        this.labRoomMapper = labRoomMapper;
        this.sysDictMapper = sysDictMapper;
        this.assetInventoryService = assetInventoryService;
        this.operLogService = operLogService;
    }

    public PageResult<FixedAssetVO> page(String keyword, String assetCategory, String department,
                                         Integer purchaseYear, Long roomId, Integer page, Integer size,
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

        LambdaQueryWrapper<FixedAsset> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(keyword)) {
            String kw = keyword.trim();
            wrapper.and(w -> w.like(FixedAsset::getAssetCode, kw)
                    .or()
                    .like(FixedAsset::getAssetName, kw));
        }
        if (StringUtils.hasText(assetCategory)) {
            wrapper.eq(FixedAsset::getAssetCategory, assetCategory.trim());
        }
        if (StringUtils.hasText(department)) {
            wrapper.eq(FixedAsset::getDepartment, department.trim());
        }
        if (purchaseYear != null) {
            wrapper.eq(FixedAsset::getPurchaseYear, purchaseYear);
        }
        if (roomId != null) {
            wrapper.eq(FixedAsset::getRoomId, roomId);
        }

        if (field == null) {
            wrapper.orderByAsc(FixedAsset::getId);
        } else {
            SFunction<FixedAsset, ?> column = resolveSortColumn(field);
            if ("desc".equals(order)) {
                wrapper.orderByDesc(column);
            } else {
                wrapper.orderByAsc(column);
            }
            wrapper.orderByAsc(FixedAsset::getId);
        }

        Page<FixedAsset> result = fixedAssetMapper.selectPage(new Page<>(currentPage, pageSize), wrapper);
        return new PageResult<>(toVOList(result.getRecords()), result.getTotal());
    }

    public FixedAssetDetailResponse detail(Long id) {
        FixedAsset asset = fixedAssetMapper.selectById(id);
        if (asset == null) {
            throw new BusinessException(Result.CODE_NOT_FOUND, "资产不存在");
        }
        FixedAssetVO vo = toVOList(List.of(asset)).get(0);
        List<AssetInventoryVO> inventories = assetInventoryService.listByAsset(id);
        return new FixedAssetDetailResponse(vo, inventories);
    }

    public FixedAssetStatisticsResponse statistics() {
        List<SysDict> categoryDicts = sysDictMapper.selectList(new LambdaQueryWrapper<SysDict>()
                .eq(SysDict::getDictType, DICT_ASSET_CATEGORY)
                .orderByAsc(SysDict::getSortOrder)
                .orderByAsc(SysDict::getId));
        Map<String, String> categoryNames = new HashMap<>();
        Map<String, Integer> categoryOrder = new HashMap<>();
        for (int i = 0; i < categoryDicts.size(); i++) {
            SysDict dict = categoryDicts.get(i);
            if (dict.getDictCode() == null) {
                continue;
            }
            categoryNames.put(dict.getDictCode(), dict.getDictName());
            categoryOrder.putIfAbsent(dict.getDictCode(), i);
        }

        List<Map<String, Object>> categoryRows = fixedAssetMapper.selectMaps(
                new QueryWrapper<FixedAsset>()
                        .select("asset_category AS group_key",
                                "COUNT(*) AS cnt",
                                "SUM(original_value) AS total_value")
                        .groupBy("asset_category"));
        List<CategoryStat> byCategory = new ArrayList<>();
        for (Map<String, Object> row : categoryRows) {
            String categoryCode = mapString(row.get("group_key"));
            if (categoryCode == null) {
                continue;
            }
            byCategory.add(new CategoryStat(categoryCode,
                    categoryNames.getOrDefault(categoryCode, categoryCode),
                    mapLong(row.get("cnt")), mapDecimal(row.get("total_value"))));
        }
        byCategory.sort(Comparator
                .comparingInt((CategoryStat stat) -> categoryOrder.getOrDefault(stat.getCategoryCode(),
                        Integer.MAX_VALUE))
                .thenComparing(CategoryStat::getCategoryCode));

        List<Map<String, Object>> yearRows = fixedAssetMapper.selectMaps(
                new QueryWrapper<FixedAsset>()
                        .select("purchase_year AS group_key",
                                "COUNT(*) AS cnt",
                                "SUM(original_value) AS total_value")
                        .groupBy("purchase_year"));
        List<YearStat> byYear = new ArrayList<>();
        for (Map<String, Object> row : yearRows) {
            byYear.add(new YearStat(mapInteger(row.get("group_key")),
                    mapLong(row.get("cnt")), mapDecimal(row.get("total_value"))));
        }
        byYear.sort(Comparator.comparing(YearStat::getPurchaseYear).reversed());

        List<Map<String, Object>> departmentRows = fixedAssetMapper.selectMaps(
                new QueryWrapper<FixedAsset>()
                        .select("department AS group_key",
                                "COUNT(*) AS cnt",
                                "SUM(original_value) AS total_value")
                        .groupBy("department"));
        List<DepartmentStat> byDepartment = new ArrayList<>();
        for (Map<String, Object> row : departmentRows) {
            byDepartment.add(new DepartmentStat(mapString(row.get("group_key")),
                    mapLong(row.get("cnt")), mapDecimal(row.get("total_value"))));
        }
        byDepartment.sort(Comparator.comparing(DepartmentStat::getDepartment));

        return new FixedAssetStatisticsResponse(byCategory, byYear, byDepartment);
    }

    /**
     * 统计已到折旧年限的资产数量，供首页看板复用固定资产模块的折旧规则。
     */
    public long countDepreciationDue() {
        return fixedAssetMapper.countDepreciationDue(LocalDate.now(), DEFAULT_USEFUL_LIFE_YEARS);
    }

    @Transactional
    public FixedAssetVO create(FixedAssetRequest request, String clientIp) {
        LoginUser current = requireCurrentUser();
        String assetCode = request.getAssetCode().trim();
        String assetName = request.getAssetName().trim();
        String assetCategory = request.getAssetCategory().trim();
        String department = request.getDepartment().trim();
        int usefulLifeYears = resolveUsefulLifeYears(request.getUsefulLifeYears());
        validateOriginalValue(request.getOriginalValue());
        validatePurchaseDate(request.getPurchaseDate());
        validateCategory(assetCategory);
        validateRoom(request.getRoomId());
        checkAssetCodeUnique(assetCode, null);

        FixedAsset asset = new FixedAsset();
        asset.setAssetCode(assetCode);
        asset.setAssetName(assetName);
        asset.setAssetCategory(assetCategory);
        asset.setPurchaseDate(request.getPurchaseDate());
        asset.setDepartment(department);
        asset.setOriginalValue(request.getOriginalValue());
        asset.setUsefulLifeYears(usefulLifeYears);
        asset.setRoomId(request.getRoomId());
        asset.setRemark(trimToNull(request.getRemark()));
        try {
            fixedAssetMapper.insert(asset);
        } catch (DuplicateKeyException ex) {
            throw new BusinessException(Result.CODE_CONFLICT, "资产编号已存在");
        }

        FixedAsset saved = fixedAssetMapper.selectById(asset.getId());
        operLogService.recordSuccess(current.getUserId(), current.getRealName(), "固定资产管理", "新增",
                "新增资产 " + assetCode + "（" + assetName + "）", clientIp);
        return toVOList(List.of(saved)).get(0);
    }

    @Transactional
    public FixedAssetVO update(Long id, FixedAssetRequest request, String clientIp) {
        LoginUser current = requireCurrentUser();
        FixedAsset existing = fixedAssetMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(Result.CODE_NOT_FOUND, "资产不存在");
        }
        String assetCode = request.getAssetCode().trim();
        String assetName = request.getAssetName().trim();
        String assetCategory = request.getAssetCategory().trim();
        String department = request.getDepartment().trim();
        int usefulLifeYears = resolveUsefulLifeYears(request.getUsefulLifeYears());
        validateOriginalValue(request.getOriginalValue());
        validatePurchaseDate(request.getPurchaseDate());
        validateCategory(assetCategory);
        validateRoom(request.getRoomId());
        checkAssetCodeUnique(assetCode, id);

        LambdaUpdateWrapper<FixedAsset> wrapper = new LambdaUpdateWrapper<FixedAsset>()
                .eq(FixedAsset::getId, id)
                .set(FixedAsset::getAssetCode, assetCode)
                .set(FixedAsset::getAssetName, assetName)
                .set(FixedAsset::getAssetCategory, assetCategory)
                .set(FixedAsset::getPurchaseDate, request.getPurchaseDate())
                .set(FixedAsset::getDepartment, department)
                .set(FixedAsset::getOriginalValue, request.getOriginalValue())
                .set(FixedAsset::getUsefulLifeYears, usefulLifeYears)
                .set(FixedAsset::getRoomId, request.getRoomId())
                .set(FixedAsset::getRemark, trimToNull(request.getRemark()));
        try {
            fixedAssetMapper.update(null, wrapper);
        } catch (DuplicateKeyException ex) {
            throw new BusinessException(Result.CODE_CONFLICT, "资产编号已存在");
        }

        FixedAsset updated = fixedAssetMapper.selectById(id);
        operLogService.recordSuccess(current.getUserId(), current.getRealName(), "固定资产管理", "修改",
                "修改资产 " + assetCode + "（" + assetName + "）", clientIp);
        return toVOList(List.of(updated)).get(0);
    }

    @Transactional
    public void delete(Long id, String clientIp) {
        LoginUser current = requireCurrentUser();
        FixedAsset existing = fixedAssetMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(Result.CODE_NOT_FOUND, "资产不存在");
        }
        Long inventoryCount = assetInventoryMapper.selectCount(new LambdaQueryWrapper<AssetInventory>()
                .eq(AssetInventory::getAssetId, id));
        if (inventoryCount != null && inventoryCount > 0) {
            throw new BusinessException(Result.CODE_CONFLICT, "资产已有盘点记录，不能删除");
        }
        try {
            fixedAssetMapper.deleteById(id);
        } catch (DataIntegrityViolationException ex) {
            throw new BusinessException(Result.CODE_CONFLICT, "资产已有盘点记录，不能删除");
        }
        operLogService.recordSuccess(current.getUserId(), current.getRealName(), "固定资产管理", "删除",
                "删除资产 " + existing.getAssetCode() + "（" + existing.getAssetName() + "）", clientIp);
    }

    private List<FixedAssetVO> toVOList(List<FixedAsset> records) {
        if (records.isEmpty()) {
            return List.of();
        }
        Map<String, String> categoryNames = new HashMap<>();
        for (SysDict dict : sysDictMapper.selectList(new LambdaQueryWrapper<SysDict>()
                .eq(SysDict::getDictType, DICT_ASSET_CATEGORY))) {
            if (dict.getDictCode() != null) {
                categoryNames.put(dict.getDictCode(), dict.getDictName());
            }
        }
        Set<Long> roomIds = new HashSet<>();
        for (FixedAsset asset : records) {
            if (asset.getRoomId() != null) {
                roomIds.add(asset.getRoomId());
            }
        }
        Map<Long, String> roomNames = new HashMap<>();
        if (!roomIds.isEmpty()) {
            for (LabRoom room : labRoomMapper.selectByIds(roomIds)) {
                roomNames.put(room.getId(), room.getRoomName());
            }
        }
        LocalDate today = LocalDate.now();
        return records.stream()
                .map(asset -> toVO(asset, categoryNames, roomNames, today))
                .toList();
    }

    private FixedAssetVO toVO(FixedAsset asset, Map<String, String> categoryNames,
                              Map<Long, String> roomNames, LocalDate today) {
        Depreciation depreciation = calculateDepreciation(asset, today);
        String categoryName = categoryNames.getOrDefault(asset.getAssetCategory(), asset.getAssetCategory());
        String roomName = asset.getRoomId() == null ? null : roomNames.get(asset.getRoomId());
        return new FixedAssetVO(asset, categoryName, roomName, depreciation.usedYears(),
                depreciation.remainingValue(), depreciation.depreciationTip());
    }

    private Depreciation calculateDepreciation(FixedAsset asset, LocalDate today) {
        LocalDate purchaseDate = asset.getPurchaseDate();
        int usefulLifeYears = asset.getUsefulLifeYears() == null
                ? DEFAULT_USEFUL_LIFE_YEARS
                : asset.getUsefulLifeYears();
        if (usefulLifeYears <= 0) {
            usefulLifeYears = DEFAULT_USEFUL_LIFE_YEARS;
        }
        int usedYears = purchaseDate == null ? 0 : Period.between(purchaseDate, today).getYears();
        BigDecimal remainingValue;
        if (usedYears >= usefulLifeYears || asset.getOriginalValue() == null) {
            remainingValue = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        } else {
            remainingValue = asset.getOriginalValue()
                    .multiply(BigDecimal.valueOf((long) usefulLifeYears - usedYears))
                    .divide(BigDecimal.valueOf(usefulLifeYears), 2, RoundingMode.HALF_UP);
        }
        String depreciationTip = null;
        if (purchaseDate != null) {
            if (usedYears >= usefulLifeYears) {
                depreciationTip = "已到折旧年限";
            } else if (purchaseDate.plusYears(usefulLifeYears).isBefore(today.plusYears(1))) {
                depreciationTip = "即将到期";
            }
        }
        return new Depreciation(usedYears, remainingValue, depreciationTip);
    }

    private String mapString(Object value) {
        return value == null ? null : String.valueOf(value);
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
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        BigDecimal decimal = value instanceof BigDecimal
                ? (BigDecimal) value
                : new BigDecimal(String.valueOf(value));
        return decimal.setScale(2, RoundingMode.HALF_UP);
    }

    private SFunction<FixedAsset, ?> resolveSortColumn(String field) {
        return switch (field) {
            case "assetCode" -> FixedAsset::getAssetCode;
            case "purchaseDate" -> FixedAsset::getPurchaseDate;
            case "originalValue" -> FixedAsset::getOriginalValue;
            default -> FixedAsset::getCreatedAt;
        };
    }

    private int resolveUsefulLifeYears(Integer usefulLifeYears) {
        if (usefulLifeYears == null) {
            return DEFAULT_USEFUL_LIFE_YEARS;
        }
        if (usefulLifeYears <= 0) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "预计使用年限必须大于0");
        }
        return usefulLifeYears;
    }

    private void validateOriginalValue(BigDecimal originalValue) {
        if (originalValue == null || originalValue.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "原值必须大于0");
        }
    }

    private void validatePurchaseDate(LocalDate purchaseDate) {
        if (purchaseDate == null || purchaseDate.isAfter(LocalDate.now())) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "购置日期不能晚于今天");
        }
    }

    private void validateCategory(String assetCategory) {
        Long count = sysDictMapper.selectCount(new LambdaQueryWrapper<SysDict>()
                .eq(SysDict::getDictType, DICT_ASSET_CATEGORY)
                .eq(SysDict::getDictCode, assetCategory)
                .eq(SysDict::getStatus, 1));
        if (count == null || count == 0) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "资产类别不存在或已停用");
        }
    }

    private void validateRoom(Long roomId) {
        if (roomId == null) {
            return;
        }
        if (labRoomMapper.selectById(roomId) == null) {
            throw new BusinessException(Result.CODE_BAD_REQUEST, "实训室不存在");
        }
    }

    private void checkAssetCodeUnique(String assetCode, Long excludeId) {
        LambdaQueryWrapper<FixedAsset> wrapper = new LambdaQueryWrapper<FixedAsset>()
                .eq(FixedAsset::getAssetCode, assetCode);
        if (excludeId != null) {
            wrapper.ne(FixedAsset::getId, excludeId);
        }
        Long count = fixedAssetMapper.selectCount(wrapper);
        if (count != null && count > 0) {
            throw new BusinessException(Result.CODE_CONFLICT, "资产编号已存在");
        }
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

    private record Depreciation(int usedYears, BigDecimal remainingValue, String depreciationTip) {
    }
}
