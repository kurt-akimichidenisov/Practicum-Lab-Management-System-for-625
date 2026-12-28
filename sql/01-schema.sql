-- =============================================================
-- 实训室综合管理系统 数据库建库建表脚本
-- 依据：db-design-v1.2.md（13 张表）
-- 适用：MySQL 8.0，字符集 utf8mb4，存储引擎 InnoDB
-- 说明：脚本可重复执行，执行时会删除并重建 lab_management 数据库
-- =============================================================

SET NAMES utf8mb4;

DROP DATABASE IF EXISTS lab_management;
CREATE DATABASE lab_management
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE lab_management;

-- 1. 用户表
CREATE TABLE sys_user (
  id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  username VARCHAR(50) NOT NULL COMMENT '登录账号，唯一',
  password_hash VARCHAR(100) NOT NULL COMMENT '加密后的密码，不存明文',
  real_name VARCHAR(50) NOT NULL COMMENT '姓名',
  phone VARCHAR(20) NULL DEFAULT NULL COMMENT '联系电话',
  department VARCHAR(64) NULL DEFAULT NULL COMMENT '所属院系或部门',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1 启用，0 停用；用户只停用，不物理删除',
  token_version INT NOT NULL DEFAULT 0 COMMENT '令牌版本号',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间，更新时自动刷新',
  PRIMARY KEY (id),
  UNIQUE KEY uk_sys_user_username (username),
  KEY idx_sys_user_status (status),
  CONSTRAINT chk_sys_user_status CHECK (status IN (0, 1)),
  CONSTRAINT chk_sys_user_token_version CHECK (token_version >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 2. 角色表
CREATE TABLE sys_role (
  id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  role_code VARCHAR(32) NOT NULL COMMENT '角色编码：SYS_ADMIN / LAB_ADMIN / TEACHER，唯一',
  role_name VARCHAR(50) NOT NULL COMMENT '角色名称：系统管理员 / 实训室管理员 / 任课教师',
  permission_scope TEXT NULL DEFAULT NULL COMMENT '角色的菜单和操作权限配置，只能在该角色固定权限范围内关闭部分权限',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1 启用，0 停用',
  remark VARCHAR(200) NULL DEFAULT NULL COMMENT '说明',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_sys_role_code (role_code),
  CONSTRAINT chk_sys_role_status CHECK (status IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色表';

-- 3. 用户角色关联表
CREATE TABLE sys_user_role (
  id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  user_id BIGINT NOT NULL COMMENT '用户，关联 sys_user.id',
  role_id BIGINT NOT NULL COMMENT '角色，关联 sys_role.id',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '授权时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_user_role (user_id, role_id),
  KEY idx_ur_role_id (role_id),
  CONSTRAINT fk_sys_user_role_user FOREIGN KEY (user_id) REFERENCES sys_user (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_sys_user_role_role FOREIGN KEY (role_id) REFERENCES sys_role (id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户角色关联表';

-- 4. 数据字典表
CREATE TABLE sys_dict (
  id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  dict_type VARCHAR(50) NOT NULL COMMENT '字典类型，如 equipment_category、asset_category',
  dict_code VARCHAR(50) NOT NULL COMMENT '字典项编码，同一类型下唯一',
  dict_name VARCHAR(100) NOT NULL COMMENT '字典项名称',
  sort_order INT NOT NULL DEFAULT 0 COMMENT '排序号',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1 启用，0 停用',
  remark VARCHAR(200) NULL DEFAULT NULL COMMENT '备注',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_dict_type_code (dict_type, dict_code),
  KEY idx_dict_type_status (dict_type, status),
  CONSTRAINT chk_sys_dict_status CHECK (status IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='数据字典表';

-- 5. 操作日志表
CREATE TABLE sys_oper_log (
  id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  operator_id BIGINT NULL DEFAULT NULL COMMENT '操作人，关联 sys_user.id',
  operator_name VARCHAR(50) NOT NULL COMMENT '操作人姓名，写入时保存',
  module_name VARCHAR(50) NOT NULL COMMENT '所属模块',
  oper_type VARCHAR(32) NOT NULL COMMENT '操作类型，如登录、新增、修改、删除',
  oper_content VARCHAR(500) NOT NULL COMMENT '操作内容',
  request_ip VARCHAR(45) NULL DEFAULT NULL COMMENT '客户端 IP',
  oper_result VARCHAR(16) NOT NULL DEFAULT '成功' COMMENT '操作结果：成功 / 失败',
  oper_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  PRIMARY KEY (id),
  KEY idx_oper_log_module_time (module_name, oper_time),
  KEY idx_oper_log_operator (operator_id, oper_time),
  CONSTRAINT chk_oper_log_result CHECK (oper_result IN ('成功', '失败')),
  CONSTRAINT fk_oper_log_operator FOREIGN KEY (operator_id) REFERENCES sys_user (id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='操作日志表';

-- 6. 实训室表
CREATE TABLE lab_room (
  id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  room_code VARCHAR(32) NOT NULL COMMENT '实训室编号，唯一',
  room_name VARCHAR(100) NOT NULL COMMENT '实训室名称',
  building VARCHAR(64) NULL DEFAULT NULL COMMENT '所在楼栋',
  floor_no VARCHAR(20) NOT NULL COMMENT '所在楼层',
  capacity INT NOT NULL COMMENT '容纳人数，大于 0',
  status VARCHAR(16) NOT NULL DEFAULT '可用' COMMENT '状态：可用 / 维修 / 停用',
  occupancy_info VARCHAR(200) NULL DEFAULT '当前空闲' COMMENT '当前占用情况说明',
  remark VARCHAR(300) NULL DEFAULT NULL COMMENT '备注',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间，更新时自动刷新',
  PRIMARY KEY (id),
  UNIQUE KEY uk_lab_room_code (room_code),
  KEY idx_lab_room_floor_status (floor_no, status),
  CONSTRAINT chk_lab_room_capacity CHECK (capacity > 0),
  CONSTRAINT chk_lab_room_status CHECK (status IN ('可用', '维修', '停用'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='实训室表';

-- 7. 设备台账表
CREATE TABLE equipment (
  id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  equipment_code VARCHAR(32) NOT NULL COMMENT '设备编号，唯一',
  equipment_name VARCHAR(100) NOT NULL COMMENT '设备名称',
  category_code VARCHAR(50) NOT NULL COMMENT '设备类别，对应 sys_dict 中 equipment_category 的 dict_code',
  model_spec VARCHAR(100) NULL DEFAULT NULL COMMENT '规格型号',
  room_id BIGINT NOT NULL COMMENT '所属实训室，关联 lab_room.id',
  status VARCHAR(16) NOT NULL DEFAULT '闲置' COMMENT '状态：在用 / 闲置 / 维修 / 报废',
  purchase_date DATE NULL DEFAULT NULL COMMENT '购置日期',
  unit_price DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '单价（元），不小于 0',
  remark VARCHAR(300) NULL DEFAULT NULL COMMENT '备注',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间，更新时自动刷新',
  PRIMARY KEY (id),
  UNIQUE KEY uk_equipment_code (equipment_code),
  -- 用于按实训室和状态筛选设备、统计各实训室设备状态分布
  KEY idx_equipment_room_status (room_id, status),
  KEY idx_equipment_category (category_code),
  CONSTRAINT chk_equipment_status CHECK (status IN ('在用', '闲置', '维修', '报废')),
  CONSTRAINT chk_equipment_unit_price CHECK (unit_price >= 0),
  CONSTRAINT fk_equipment_room FOREIGN KEY (room_id) REFERENCES lab_room (id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='设备台账表';

-- 8. 设备状态变更记录表
CREATE TABLE equipment_status_log (
  id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  equipment_id BIGINT NOT NULL COMMENT '设备，关联 equipment.id',
  before_status VARCHAR(16) NOT NULL COMMENT '变更前状态',
  after_status VARCHAR(16) NOT NULL COMMENT '变更后状态',
  change_reason VARCHAR(300) NOT NULL COMMENT '变更原因',
  operator_id BIGINT NULL DEFAULT NULL COMMENT '操作人，关联 sys_user.id',
  operator_name VARCHAR(50) NOT NULL COMMENT '操作人姓名，写入时保存',
  change_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '变更时间',
  PRIMARY KEY (id),
  KEY idx_esl_equip_time (equipment_id, change_time),
  KEY idx_esl_operator (operator_id),
  CONSTRAINT chk_esl_before_status CHECK (before_status IN ('在用', '闲置', '维修', '报废')),
  CONSTRAINT chk_esl_after_status CHECK (after_status IN ('在用', '闲置', '维修', '报废')),
  CONSTRAINT fk_esl_equipment FOREIGN KEY (equipment_id) REFERENCES equipment (id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_esl_operator FOREIGN KEY (operator_id) REFERENCES sys_user (id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='设备状态变更记录表';

-- 9. 设备借用归还记录表
CREATE TABLE equipment_borrow (
  id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  borrow_no VARCHAR(32) NOT NULL COMMENT '借用单号，唯一',
  equipment_id BIGINT NOT NULL COMMENT '借用设备，关联 equipment.id',
  borrower_id BIGINT NOT NULL COMMENT '借用人，关联 sys_user.id',
  handler_id BIGINT NULL DEFAULT NULL COMMENT '经办人，关联 sys_user.id',
  borrow_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '借出时间',
  due_time DATETIME NOT NULL COMMENT '应还时间，不早于 borrow_time',
  return_time DATETIME NULL DEFAULT NULL COMMENT '实际归还时间，未归还为空',
  borrow_status VARCHAR(16) NOT NULL DEFAULT '借用中' COMMENT '借用状态：借用中 / 已归还',
  purpose VARCHAR(200) NULL DEFAULT NULL COMMENT '借用用途',
  remark VARCHAR(300) NULL DEFAULT NULL COMMENT '备注',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间，更新时自动刷新',
  PRIMARY KEY (id),
  UNIQUE KEY uk_borrow_no (borrow_no),
  KEY idx_borrow_borrower_status_due (borrower_id, borrow_status, due_time),
  -- 用于查询借用中且已超期（或即将到期）的借用记录
  KEY idx_borrow_status_due (borrow_status, due_time),
  KEY idx_borrow_equipment (equipment_id),
  CONSTRAINT chk_borrow_status CHECK (borrow_status IN ('借用中', '已归还')),
  CONSTRAINT chk_borrow_due_time CHECK (due_time >= borrow_time),
  CONSTRAINT fk_borrow_equipment FOREIGN KEY (equipment_id) REFERENCES equipment (id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_borrow_borrower FOREIGN KEY (borrower_id) REFERENCES sys_user (id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_borrow_handler FOREIGN KEY (handler_id) REFERENCES sys_user (id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='设备借用归还记录表';

-- 10. 固定资产卡片表
CREATE TABLE fixed_asset (
  id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  asset_code VARCHAR(32) NOT NULL COMMENT '资产编号，唯一',
  asset_name VARCHAR(100) NOT NULL COMMENT '资产名称',
  asset_category VARCHAR(50) NOT NULL COMMENT '资产类别，对应 sys_dict 中 asset_category 的 dict_code',
  purchase_date DATE NOT NULL COMMENT '购置日期',
  purchase_year SMALLINT GENERATED ALWAYS AS (YEAR(purchase_date)) STORED COMMENT '购置年份，生成列：GENERATED ALWAYS AS (YEAR(purchase_date)) STORED',
  department VARCHAR(64) NOT NULL COMMENT '使用部门',
  original_value DECIMAL(12,2) NOT NULL COMMENT '原值（元），大于 0',
  useful_life_years INT NOT NULL DEFAULT 5 COMMENT '预计使用年限（年），大于 0',
  room_id BIGINT NULL DEFAULT NULL COMMENT '存放实训室，关联 lab_room.id，可为空',
  remark VARCHAR(300) NULL DEFAULT NULL COMMENT '备注',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间，更新时自动刷新',
  PRIMARY KEY (id),
  UNIQUE KEY uk_fixed_asset_code (asset_code),
  KEY idx_asset_cat_year_dept (asset_category, purchase_year, department),
  KEY idx_asset_room (room_id),
  CONSTRAINT chk_asset_original_value CHECK (original_value > 0),
  CONSTRAINT chk_asset_useful_life CHECK (useful_life_years > 0),
  CONSTRAINT fk_asset_room FOREIGN KEY (room_id) REFERENCES lab_room (id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='固定资产卡片表';

-- 11. 资产盘点记录表
CREATE TABLE asset_inventory (
  id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  inventory_no VARCHAR(32) NOT NULL COMMENT '盘点单号，唯一',
  asset_id BIGINT NOT NULL COMMENT '资产，关联 fixed_asset.id',
  inventory_date DATE NOT NULL COMMENT '盘点日期',
  inventory_result VARCHAR(16) NOT NULL DEFAULT '正常' COMMENT '盘点结果：正常 / 盘盈 / 盘亏 / 损毁',
  inspector_id BIGINT NULL DEFAULT NULL COMMENT '盘点人，关联 sys_user.id',
  inspector_name VARCHAR(50) NOT NULL COMMENT '盘点人姓名，写入时保存',
  remark VARCHAR(300) NULL DEFAULT NULL COMMENT '备注',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_inventory_no (inventory_no),
  KEY idx_inv_asset_date (asset_id, inventory_date),
  KEY idx_inv_inspector (inspector_id),
  CONSTRAINT chk_inventory_result CHECK (inventory_result IN ('正常', '盘盈', '盘亏', '损毁')),
  CONSTRAINT fk_inv_asset FOREIGN KEY (asset_id) REFERENCES fixed_asset (id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_inv_inspector FOREIGN KEY (inspector_id) REFERENCES sys_user (id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='资产盘点记录表';

-- 12. 耗材台账表
CREATE TABLE consumable (
  id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  consumable_code VARCHAR(32) NOT NULL COMMENT '耗材编号，唯一',
  consumable_name VARCHAR(100) NOT NULL COMMENT '耗材名称',
  spec_model VARCHAR(100) NULL DEFAULT NULL COMMENT '规格型号',
  unit VARCHAR(20) NOT NULL COMMENT '计量单位',
  ref_price DECIMAL(10,2) NOT NULL COMMENT '参考单价（元），大于 0',
  current_stock INT NOT NULL DEFAULT 0 COMMENT '当前库存，不小于 0，随出入库增减',
  min_stock_threshold INT NOT NULL DEFAULT 10 COMMENT '库存预警下限，不小于 0。current_stock 小于该值时预警',
  remark VARCHAR(300) NULL DEFAULT NULL COMMENT '备注',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间，更新时自动刷新',
  PRIMARY KEY (id),
  UNIQUE KEY uk_consumable_code (consumable_code),
  CONSTRAINT chk_consumable_ref_price CHECK (ref_price > 0),
  CONSTRAINT chk_consumable_current_stock CHECK (current_stock >= 0),
  CONSTRAINT chk_consumable_min_threshold CHECK (min_stock_threshold >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='耗材台账表';

-- 13. 耗材出入库记录表
CREATE TABLE consumable_stock_record (
  id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  record_no VARCHAR(32) NOT NULL COMMENT '出入库单号，唯一',
  consumable_id BIGINT NOT NULL COMMENT '耗材，关联 consumable.id',
  record_type VARCHAR(16) NOT NULL COMMENT '记录类型：入库 / 领用出库',
  quantity INT NOT NULL COMMENT '数量，大于 0',
  unit_price DECIMAL(10,2) NOT NULL COMMENT '单价（元），大于 0',
  total_amount DECIMAL(12,2) NOT NULL COMMENT '总金额（元）',
  recipient_id BIGINT NULL DEFAULT NULL COMMENT '领用人，关联 sys_user.id，领用出库时填写',
  operator_id BIGINT NULL DEFAULT NULL COMMENT '经办人，关联 sys_user.id',
  operator_name VARCHAR(50) NOT NULL COMMENT '经办人姓名，写入时保存',
  record_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '登记时间',
  remark VARCHAR(300) NULL DEFAULT NULL COMMENT '备注',
  PRIMARY KEY (id),
  UNIQUE KEY uk_csr_record_no (record_no),
  KEY idx_csr_type_time (record_type, record_time),
  KEY idx_csr_recipient_time (recipient_id, record_time),
  KEY idx_csr_consumable (consumable_id),
  CONSTRAINT chk_csr_record_type CHECK (record_type IN ('入库', '领用出库')),
  CONSTRAINT chk_csr_quantity CHECK (quantity > 0),
  CONSTRAINT chk_csr_unit_price CHECK (unit_price > 0),
  CONSTRAINT chk_csr_total_amount CHECK (total_amount > 0),
  CONSTRAINT fk_csr_consumable FOREIGN KEY (consumable_id) REFERENCES consumable (id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_csr_recipient FOREIGN KEY (recipient_id) REFERENCES sys_user (id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_csr_operator FOREIGN KEY (operator_id) REFERENCES sys_user (id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='耗材出入库记录表';
