package com.lab.management.security;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * 权限控制注解：当前用户任一启用角色的 permission_scope 中，
 * menus 包含注解里任意一个菜单且 actions 包含指定操作时放行。
 */
@Target({ElementType.TYPE, ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
public @interface RequirePermission {

    String[] menus();

    String action();
}
