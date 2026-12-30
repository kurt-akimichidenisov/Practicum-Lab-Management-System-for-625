package com.lab.management.service;

import com.lab.management.common.BusinessException;
import com.lab.management.common.Result;
import com.lab.management.dto.DashboardAlertsResponse;
import com.lab.management.dto.DashboardSummaryResponse;
import com.lab.management.mapper.DashboardMapper;
import com.lab.management.security.LoginUser;
import com.lab.management.security.UserContext;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Service
public class DashboardService {

    private static final String ROLE_LAB_ADMIN = "LAB_ADMIN";
    private static final String MENU_ROOM = "room";
    private static final String MENU_EQUIPMENT = "equipment";
    private static final String MENU_BORROW = "borrow";
    private static final String MENU_ASSET = "asset";
    private static final String MENU_CONSUMABLE = "consumable";
    private static final String MENU_SYSTEM = "system";

    private final AuthService authService;
    private final DashboardMapper dashboardMapper;
    private final FixedAssetService fixedAssetService;

    public DashboardService(AuthService authService,
                            DashboardMapper dashboardMapper,
                            FixedAssetService fixedAssetService) {
        this.authService = authService;
        this.dashboardMapper = dashboardMapper;
        this.fixedAssetService = fixedAssetService;
    }

    public DashboardSummaryResponse summary() {
        LoginUser current = requireCurrentUser();
        Set<String> menus = currentMenus(current);
        LocalDate today = LocalDate.now();
        LocalDateTime now = LocalDateTime.now();

        DashboardSummaryResponse response = new DashboardSummaryResponse();
        if (menus.contains(MENU_ROOM)) {
            response.setRoom(dashboardMapper.roomSummary());
        }
        if (menus.contains(MENU_EQUIPMENT)) {
            response.setEquipment(dashboardMapper.equipmentSummary());
        }
        if (menus.contains(MENU_BORROW)) {
            response.setBorrow(current.hasRole(ROLE_LAB_ADMIN)
                    ? dashboardMapper.borrowSummary(now)
                    : dashboardMapper.borrowSummaryByBorrower(current.getUserId(), now));
        }
        if (menus.contains(MENU_ASSET)) {
            DashboardSummaryResponse.AssetSummary asset = dashboardMapper.assetSummary();
            asset.setDepreciationDue(fixedAssetService.countDepreciationDue());
            response.setAsset(asset);
        }
        if (menus.contains(MENU_CONSUMABLE)) {
            response.setConsumable(dashboardMapper.consumableSummary());
        }
        if (menus.contains(MENU_SYSTEM)) {
            response.setSystem(dashboardMapper.systemSummary(
                    today.atStartOfDay(), today.plusDays(1).atStartOfDay()));
        }
        return response;
    }

    public DashboardAlertsResponse alerts() {
        LoginUser current = requireCurrentUser();
        Set<String> menus = currentMenus(current);
        LocalDate today = LocalDate.now();
        LocalDateTime now = LocalDateTime.now();

        DashboardAlertsResponse response = new DashboardAlertsResponse();
        response.setOverdueBorrows(List.of());
        response.setLowStockItems(List.of());

        if (menus.contains(MENU_BORROW)) {
            if (current.hasRole(ROLE_LAB_ADMIN)) {
                response.setOverdueBorrowTotal(dashboardMapper.countOverdueBorrows(now));
                response.setOverdueBorrows(dashboardMapper.overdueBorrows(now, today));
            } else {
                response.setOverdueBorrowTotal(dashboardMapper.countOverdueBorrowsByBorrower(
                        current.getUserId(), now));
                response.setOverdueBorrows(dashboardMapper.overdueBorrowsByBorrower(
                        current.getUserId(), now, today));
            }
        }
        if (menus.contains(MENU_CONSUMABLE)) {
            response.setLowStockTotal(dashboardMapper.countLowStockItems());
            response.setLowStockItems(dashboardMapper.lowStockItems());
        }
        return response;
    }

    private Set<String> currentMenus(LoginUser current) {
        List<String> menus = authService.getUserInfo(current.getUserId()).getMenus();
        return menus == null ? Set.of() : new LinkedHashSet<>(menus);
    }

    private LoginUser requireCurrentUser() {
        LoginUser current = UserContext.get();
        if (current == null) {
            throw new BusinessException(Result.CODE_UNAUTHORIZED, "未登录或登录已失效");
        }
        return current;
    }
}
