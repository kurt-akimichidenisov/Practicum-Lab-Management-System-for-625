package com.lab.management.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class LabRoomCreateRequest {

    @NotBlank(message = "实训室编号不能为空")
    @Size(max = 32, message = "实训室编号长度不能超过32")
    @JsonProperty("room_code")
    @JsonAlias("roomCode")
    private String roomCode;

    @NotBlank(message = "实训室名称不能为空")
    @Size(max = 100, message = "实训室名称长度不能超过100")
    @JsonProperty("room_name")
    @JsonAlias("roomName")
    private String roomName;

    @Size(max = 64, message = "所在楼栋长度不能超过64")
    private String building;

    @NotBlank(message = "所在楼层不能为空")
    @Size(max = 20, message = "所在楼层长度不能超过20")
    @JsonProperty("floor_no")
    @JsonAlias("floorNo")
    private String floorNo;

    @NotNull(message = "容纳人数不能为空")
    @Min(value = 1, message = "容纳人数必须大于0")
    private Integer capacity;

    private String status;

    @Size(max = 200, message = "占用说明长度不能超过200")
    @JsonProperty("occupancy_info")
    @JsonAlias("occupancyInfo")
    private String occupancyInfo;

    @Size(max = 300, message = "备注长度不能超过300")
    private String remark;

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
}
