package com.lab.management.controller;

import com.lab.management.common.IpUtil;
import com.lab.management.common.PageResult;
import com.lab.management.common.Result;
import com.lab.management.dto.BorrowCreateRequest;
import com.lab.management.dto.BorrowVO;
import com.lab.management.security.RequirePermission;
import com.lab.management.security.RequireRole;
import com.lab.management.service.BorrowService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/borrows")
public class BorrowController {

    private final BorrowService borrowService;

    public BorrowController(BorrowService borrowService) {
        this.borrowService = borrowService;
    }

    @RequireRole({"LAB_ADMIN", "TEACHER"})
    @RequirePermission(menus = {"borrow"}, action = "view")
    @GetMapping
    public Result<PageResult<BorrowVO>> page(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String borrowStatus,
            @RequestParam(required = false) Boolean overdue,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer size,
            @RequestParam(required = false) String sortField,
            @RequestParam(required = false) String sortOrder) {
        return Result.ok(borrowService.page(keyword, borrowStatus, overdue, page, size,
                sortField, sortOrder));
    }

    @RequireRole({"LAB_ADMIN", "TEACHER"})
    @RequirePermission(menus = {"borrow"}, action = "borrow")
    @PostMapping
    public Result<BorrowVO> create(@Valid @RequestBody BorrowCreateRequest request,
                                   HttpServletRequest httpRequest) {
        return Result.ok(borrowService.create(request, IpUtil.getClientIp(httpRequest)));
    }

    @RequireRole({"LAB_ADMIN", "TEACHER"})
    @RequirePermission(menus = {"borrow"}, action = "return")
    @PutMapping("/{id}/return")
    public Result<BorrowVO> returnBorrow(@PathVariable Long id, HttpServletRequest httpRequest) {
        return Result.ok(borrowService.returnBorrow(id, IpUtil.getClientIp(httpRequest)));
    }
}
