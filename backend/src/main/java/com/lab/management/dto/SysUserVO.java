package com.lab.management.dto;

import com.lab.management.entity.SysRole;
import com.lab.management.entity.SysUser;

import java.time.LocalDateTime;

/**
 * 用户管理列表/详情返回对象，不包含密码哈希和令牌版本等敏感字段。
 */
public class SysUserVO {

    private Long id;
    private String username;
    private String realName;
    private String phone;
    private String department;
    private Integer status;
    private String roleCode;
    private String roleName;
    private LocalDateTime createdAt;

    public SysUserVO() {
    }

    public SysUserVO(SysUser user, SysRole role) {
        this.id = user.getId();
        this.username = user.getUsername();
        this.realName = user.getRealName();
        this.phone = user.getPhone();
        this.department = user.getDepartment();
        this.status = user.getStatus();
        this.roleCode = role == null ? null : role.getRoleCode();
        this.roleName = role == null ? null : role.getRoleName();
        this.createdAt = user.getCreatedAt();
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

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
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

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
