package com.lab.management.common;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.util.StringUtils;

public final class IpUtil {

    private IpUtil() {
    }

    public static String getClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        String ip;
        if (StringUtils.hasText(forwarded)) {
            ip = forwarded.split(",")[0].trim();
        } else {
            ip = request.getRemoteAddr();
        }
        if (!StringUtils.hasText(ip)) {
            return "";
        }
        return ip.length() > 45 ? ip.substring(0, 45) : ip;
    }
}
