package com.lab.management.dto;

import jakarta.validation.constraints.NotNull;

import java.util.List;

public class RolePermissionUpdateRequest {

    @NotNull(message = "菜单权限不能为空")
    private List<String> menus;

    @NotNull(message = "操作权限不能为空")
    private List<String> actions;

    public List<String> getMenus() {
        return menus;
    }

    public void setMenus(List<String> menus) {
        this.menus = menus;
    }

    public List<String> getActions() {
        return actions;
    }

    public void setActions(List<String> actions) {
        this.actions = actions;
    }
}
