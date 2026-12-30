package com.lab.management.dto;

import com.lab.management.entity.SysRole;

import java.util.List;

public class SysRolePermissionVO {

    private Long id;
    private String roleCode;
    private String roleName;
    private Integer status;
    private List<String> menus;
    private List<String> actions;
    private List<String> maxMenus;
    private List<String> maxActions;

    public SysRolePermissionVO() {
    }

    public SysRolePermissionVO(SysRole role, List<String> menus, List<String> actions,
                               List<String> maxMenus, List<String> maxActions) {
        this.id = role.getId();
        this.roleCode = role.getRoleCode();
        this.roleName = role.getRoleName();
        this.status = role.getStatus();
        this.menus = menus;
        this.actions = actions;
        this.maxMenus = maxMenus;
        this.maxActions = maxActions;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getRoleCode() {
        return roleCode;
    }

    public void setRoleCode(String roleCode) {
        this.roleCode = roleCode;
    }

    public String getRoleName() {
        return roleName;
    }

    public void setRoleName(String roleName) {
        this.roleName = roleName;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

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

    public List<String> getMaxMenus() {
        return maxMenus;
    }

    public void setMaxMenus(List<String> maxMenus) {
        this.maxMenus = maxMenus;
    }

    public List<String> getMaxActions() {
        return maxActions;
    }

    public void setMaxActions(List<String> maxActions) {
        this.maxActions = maxActions;
    }
}
