package com.lab.management.security;

import java.util.List;
import java.util.Map;

/**
 * 三个固定角色的权限上限，与 sys_role.permission_scope 的种子数据一致。
 */
public final class RolePermissionLimit {

    public static final String ROLE_SYS_ADMIN = "SYS_ADMIN";
    public static final String ROLE_LAB_ADMIN = "LAB_ADMIN";
    public static final String ROLE_TEACHER = "TEACHER";

    public static final String MENU_DASHBOARD = "dashboard";
    public static final String MENU_SYSTEM = "system";
    public static final String ACTION_VIEW = "view";
    public static final String ACTION_EDIT = "edit";

    public static final List<String> SYS_ADMIN_MENUS = List.of("dashboard", "system");
    public static final List<String> SYS_ADMIN_ACTIONS = List.of(
            "view", "add", "edit", "delete", "export", "audit");

    public static final List<String> LAB_ADMIN_MENUS = List.of(
            "dashboard", "room", "equipment", "borrow", "asset", "consumable");
    public static final List<String> LAB_ADMIN_ACTIONS = List.of(
            "view", "add", "edit", "delete", "borrow", "return", "inventory", "stock");

    public static final List<String> TEACHER_MENUS = List.of(
            "dashboard", "room", "equipment", "borrow", "consumable");
    public static final List<String> TEACHER_ACTIONS = List.of(
            "view", "borrow", "return");

    private static final Map<String, List<String>> MENU_LIMITS = Map.of(
            ROLE_SYS_ADMIN, SYS_ADMIN_MENUS,
            ROLE_LAB_ADMIN, LAB_ADMIN_MENUS,
            ROLE_TEACHER, TEACHER_MENUS);

    private static final Map<String, List<String>> ACTION_LIMITS = Map.of(
            ROLE_SYS_ADMIN, SYS_ADMIN_ACTIONS,
            ROLE_LAB_ADMIN, LAB_ADMIN_ACTIONS,
            ROLE_TEACHER, TEACHER_ACTIONS);

    private RolePermissionLimit() {
    }

    public static List<String> menus(String roleCode) {
        return MENU_LIMITS.getOrDefault(roleCode, List.of());
    }

    public static List<String> actions(String roleCode) {
        return ACTION_LIMITS.getOrDefault(roleCode, List.of());
    }
}
