package com.lab.management.dto;

import java.time.LocalDateTime;
import java.util.List;

public class LabRoomDetailResponse {

    private Long id;
    private String roomCode;
    private String roomName;
    private String building;
    private String floorNo;
    private Integer capacity;
    private String status;
    private String occupancyInfo;
    private String remark;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<EquipmentItemResponse> devices;

    public LabRoomDetailResponse() {
    }

    public LabRoomDetailResponse(Long id, String roomCode, String roomName, String building, String floorNo,
                                 Integer capacity, String status, String occupancyInfo, String remark,
                                 LocalDateTime createdAt, LocalDateTime updatedAt,
                                 List<EquipmentItemResponse> devices) {
        this.id = id;
        this.roomCode = roomCode;
        this.roomName = roomName;
        this.building = building;
        this.floorNo = floorNo;
        this.capacity = capacity;
        this.status = status;
        this.occupancyInfo = occupancyInfo;
        this.remark = remark;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.devices = devices;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getRoomCode() {
        return roomCode;
    }

    public void setRoomCode(String roomCode) {
        this.roomCode = roomCode;
    }

    public String getRoomName() {
        return roomName;
    }

    public void setRoomName(String roomName) {
        this.roomName = roomName;
    }

    public String getBuilding() {
        return building;
    }

    public void setBuilding(String building) {
        this.building = building;
    }

    public String getFloorNo() {
        return floorNo;
    }

    public void setFloorNo(String floorNo) {
        this.floorNo = floorNo;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getOccupancyInfo() {
        return occupancyInfo;
    }

    public void setOccupancyInfo(String occupancyInfo) {
        this.occupancyInfo = occupancyInfo;
    }

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public List<EquipmentItemResponse> getDevices() {
        return devices;
    }

    public void setDevices(List<EquipmentItemResponse> devices) {
        this.devices = devices;
    }
}
