package com.lab.management.dto;

import java.util.List;

public class UserInfoResponse {

    private Long id;
    private String username;
    private String realName;
    private List<String> roles;
    private List<String> menus;
    private List<String> actions;

    public UserInfoResponse() {
    }

    public UserInfoResponse(Long id, String username, String realName, List<String> roles,
                            List<String> menus, List<String> actions) {
        this.id = id;
        this.username = username;
        this.realName = realName;
        this.roles = roles;
        this.menus = menus;
        this.actions = actions;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getRealName() {
        return realName;
    }

    public void setRealName(String realName) {
        this.realName = realName;
    }

    public List<String> getRoles() {
        return roles;
    }

    public void setRoles(List<String> roles) {
        this.roles = roles;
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
}
