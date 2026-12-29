package com.lab.management.controller;

import com.lab.management.common.Result;
import com.lab.management.security.PublicApi;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HealthController {

    private static final Logger log = LoggerFactory.getLogger(HealthController.class);

    private final JdbcTemplate jdbcTemplate;

    public HealthController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @PublicApi
    @GetMapping("/health")
    public Result<Map<String, Object>> health() {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("service", "UP");
        try {
            Integer check = jdbcTemplate.queryForObject("SELECT 1", Integer.class);
            data.put("database", Integer.valueOf(1).equals(check) ? "UP" : "DOWN");
        } catch (DataAccessException ex) {
            log.error("健康检查数据库连接失败", ex);
            data.put("database", "DOWN");
        }
        return Result.ok(data);
    }
}
