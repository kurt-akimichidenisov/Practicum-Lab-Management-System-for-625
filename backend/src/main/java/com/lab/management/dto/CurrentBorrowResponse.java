package com.lab.management.dto;

import java.time.LocalDateTime;

public class CurrentBorrowResponse {

    private String borrowerName;
    private LocalDateTime borrowTime;
    private LocalDateTime dueTime;

    public CurrentBorrowResponse() {
    }

    public CurrentBorrowResponse(String borrowerName, LocalDateTime borrowTime, LocalDateTime dueTime) {
        this.borrowerName = borrowerName;
        this.borrowTime = borrowTime;
        this.dueTime = dueTime;
    }

    public String getBorrowerName() {
        return borrowerName;
    }

    public void setBorrowerName(String borrowerName) {
        this.borrowerName = borrowerName;
    }

    public LocalDateTime getBorrowTime() {
        return borrowTime;
    }

    public void setBorrowTime(LocalDateTime borrowTime) {
        this.borrowTime = borrowTime;
    }

    public LocalDateTime getDueTime() {
        return dueTime;
    }

    public void setDueTime(LocalDateTime dueTime) {
        this.dueTime = dueTime;
    }
}
