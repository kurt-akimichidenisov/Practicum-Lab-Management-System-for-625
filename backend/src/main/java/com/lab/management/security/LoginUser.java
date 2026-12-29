package com.lab.management.security;

import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.Set;

public class LoginUser {

    private final Long userId;
    private final String username;
    private final String realName;
    private final Set<String> roles;

    public LoginUser(Long userId, String username, String realName, Set<String> roles) {
        this.userId = userId;
        this.username = username;
        this.realName = realName;
        this.roles = roles == null
                ? Collections.emptySet()
                : Collections.unmodifiableSet(new LinkedHashSet<>(roles));
    }

    public Long getUserId() {
        return userId;
    }

    public String getUsername() {
        return username;
    }

    public String getRealName() {
        return realName;
    }

    public Set<String> getRoles() {
        return roles;
    }

    public boolean hasRole(String roleCode) {
        return roles.contains(roleCode);
    }
}
