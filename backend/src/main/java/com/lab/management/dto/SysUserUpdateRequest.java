package com.lab.management.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * 修改用户资料和角色。账号、密码不在此请求中，请求里携带也不会生效。
 */
public class SysUserUpdateRequest {

    @NotBlank(message = "姓名不能为空")
    @Size(max = 50, message = "姓名长度不能超过50")
    @JsonAlias("real_name")
    private String realName;

    @Size(max = 20, message = "联系电话长度不能超过20")
    private String phone;

    @Size(max = 64, message = "所属院系或部门长度不能超过64")
    private String department;

    @NotBlank(message = "角色不能为空")
    @Size(max = 32, message = "角色编码长度不能超过32")
    @JsonAlias("role_code")
    private String roleCode;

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

    public String getRoleCode() {
        return roleCode;
    }

    public void setRoleCode(String roleCode) {
        this.roleCode = roleCode;
    }
}
