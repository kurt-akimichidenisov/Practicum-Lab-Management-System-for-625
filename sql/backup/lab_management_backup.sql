-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: lab_management
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `lab_management`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `lab_management` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `lab_management`;

--
-- Table structure for table `asset_inventory`
--

DROP TABLE IF EXISTS `asset_inventory`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `asset_inventory` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `inventory_no` varchar(32) NOT NULL COMMENT '盘点单号，唯一',
  `asset_id` bigint NOT NULL COMMENT '资产，关联 fixed_asset.id',
  `inventory_date` date NOT NULL COMMENT '盘点日期',
  `inventory_result` varchar(16) NOT NULL DEFAULT '正常' COMMENT '盘点结果：正常 / 盘盈 / 盘亏 / 损毁',
  `inspector_id` bigint DEFAULT NULL COMMENT '盘点人，关联 sys_user.id',
  `inspector_name` varchar(50) NOT NULL COMMENT '盘点人姓名，写入时保存',
  `remark` varchar(300) DEFAULT NULL COMMENT '备注',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_inventory_no` (`inventory_no`),
  KEY `idx_inv_asset_date` (`asset_id`,`inventory_date`),
  KEY `idx_inv_inspector` (`inspector_id`),
  CONSTRAINT `fk_inv_asset` FOREIGN KEY (`asset_id`) REFERENCES `fixed_asset` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_inv_inspector` FOREIGN KEY (`inspector_id`) REFERENCES `sys_user` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_inventory_result` CHECK ((`inventory_result` in (_utf8mb4'正常',_utf8mb4'盘盈',_utf8mb4'盘亏',_utf8mb4'损毁')))
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='资产盘点记录表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `asset_inventory`
--

LOCK TABLES `asset_inventory` WRITE;
/*!40000 ALTER TABLE `asset_inventory` DISABLE KEYS */;
INSERT INTO `asset_inventory` VALUES (1,'INV-2026-0001',1,'2026-11-10','正常',1,'叶知秋',NULL,'2026-11-10 17:00:00'),(2,'INV-2026-0002',2,'2026-11-10','正常',2,'林书瑶',NULL,'2026-11-10 17:10:00'),(3,'INV-2026-0003',3,'2026-11-10','正常',3,'周明轩',NULL,'2026-11-10 17:20:00'),(4,'INV-2026-0004',4,'2026-11-11','正常',4,'许清嘉',NULL,'2026-11-11 17:00:00'),(5,'INV-2026-0005',5,'2026-11-11','正常',1,'叶知秋',NULL,'2026-11-11 17:10:00'),(6,'INV-2026-0006',6,'2026-11-11','正常',2,'林书瑶',NULL,'2026-11-11 17:20:00'),(7,'INV-2026-0007',7,'2026-11-12','正常',3,'周明轩',NULL,'2026-11-12 17:00:00'),(8,'INV-2026-0008',8,'2026-11-12','正常',4,'许清嘉',NULL,'2026-11-12 17:10:00'),(9,'INV-2026-0009',9,'2026-11-12','正常',1,'叶知秋',NULL,'2026-11-12 17:20:00'),(10,'INV-2026-0010',10,'2026-11-13','正常',2,'林书瑶',NULL,'2026-11-13 17:00:00'),(11,'INV-2026-0011',11,'2026-11-13','正常',3,'周明轩',NULL,'2026-11-13 17:10:00'),(12,'INV-2026-0012',12,'2026-11-13','正常',4,'许清嘉',NULL,'2026-11-13 17:20:00'),(13,'INV-2026-0013',13,'2026-11-14','正常',1,'叶知秋',NULL,'2026-11-14 17:00:00'),(14,'INV-2026-0014',14,'2026-11-14','正常',2,'林书瑶',NULL,'2026-11-14 17:10:00'),(15,'INV-2026-0015',15,'2026-11-14','正常',3,'周明轩',NULL,'2026-11-14 17:20:00'),(16,'INV-2026-0016',16,'2026-11-17','盘盈',NULL,'顾清和','外聘盘点，账外资产补登记','2026-11-17 17:00:00'),(17,'INV-2026-0017',17,'2026-11-17','盘亏',2,'林书瑶','卡片台账数量与实物不符','2026-11-17 17:10:00'),(18,'INV-2026-0018',18,'2026-11-17','正常',3,'周明轩',NULL,'2026-11-17 17:20:00'),(19,'INV-2026-0019',19,'2026-11-18','损毁',4,'许清嘉','机柜门锁及侧板变形','2026-11-18 17:00:00'),(20,'INV-2026-0020',20,'2026-11-18','正常',1,'叶知秋',NULL,'2026-11-18 17:10:00'),(21,'INV-2026-0021',21,'2026-11-18','正常',2,'林书瑶',NULL,'2026-11-18 17:20:00'),(22,'INV-2026-0022',22,'2026-11-19','正常',3,'周明轩',NULL,'2026-11-19 17:00:00'),(23,'INV-2026-0023',23,'2026-11-19','正常',4,'许清嘉',NULL,'2026-11-19 17:10:00'),(24,'INV-2026-0024',24,'2026-12-01','正常',1,'叶知秋',NULL,'2026-12-01 17:15:00');
/*!40000 ALTER TABLE `asset_inventory` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `consumable`
--

DROP TABLE IF EXISTS `consumable`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `consumable` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `consumable_code` varchar(32) NOT NULL COMMENT '耗材编号，唯一',
  `consumable_name` varchar(100) NOT NULL COMMENT '耗材名称',
  `spec_model` varchar(100) DEFAULT NULL COMMENT '规格型号',
  `unit` varchar(20) NOT NULL COMMENT '计量单位',
  `ref_price` decimal(10,2) NOT NULL COMMENT '参考单价（元），大于 0',
  `current_stock` int NOT NULL DEFAULT '0' COMMENT '当前库存，不小于 0，随出入库增减',
  `min_stock_threshold` int NOT NULL DEFAULT '10' COMMENT '库存预警下限，不小于 0。current_stock 小于该值时预警',
  `remark` varchar(300) DEFAULT NULL COMMENT '备注',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间，更新时自动刷新',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_consumable_code` (`consumable_code`),
  CONSTRAINT `chk_consumable_current_stock` CHECK ((`current_stock` >= 0)),
  CONSTRAINT `chk_consumable_min_threshold` CHECK ((`min_stock_threshold` >= 0)),
  CONSTRAINT `chk_consumable_ref_price` CHECK ((`ref_price` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='耗材台账表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `consumable`
--

LOCK TABLES `consumable` WRITE;
/*!40000 ALTER TABLE `consumable` DISABLE KEYS */;
INSERT INTO `consumable` VALUES (1,'CS-0001','网线水晶头','RJ45超五类','个',0.80,15,50,'库存低于预警下限','2026-10-08 09:00:00','2026-12-23 14:00:00'),(2,'CS-0002','双绞线','超五类非屏蔽','箱',320.00,4,3,NULL,'2026-10-08 09:00:00','2026-12-23 14:00:00'),(3,'CS-0003','A4复印纸','70g 500张/包','包',24.50,5,20,'库存低于预警下限','2026-10-08 09:00:00','2026-12-23 14:00:00'),(4,'CS-0004','黑色硒鼓','HP CF218A','支',189.00,3,2,NULL,'2026-10-08 09:00:00','2026-12-23 14:00:00'),(5,'CS-0005','有线鼠标','USB 2.0','个',39.00,0,5,'库存低于预警下限','2026-10-08 09:00:00','2026-12-23 14:00:00'),(6,'CS-0006','有线键盘','USB 2.0','个',49.00,6,5,NULL,'2026-10-08 09:00:00','2026-12-23 14:00:00'),(7,'CS-0007','焊锡丝','0.8mm 500g','卷',68.00,3,10,'库存低于预警下限','2026-10-08 09:00:00','2026-12-23 14:00:00'),(8,'CS-0008','助焊剂','松香型 100ml','瓶',12.00,8,5,NULL,'2026-10-08 09:00:00','2026-12-23 14:00:00'),(9,'CS-0009','热缩管','φ6','米',1.50,120,100,NULL,'2026-10-08 09:00:00','2026-12-23 14:00:00'),(10,'CS-0010','尼龙扎带','4×200mm 100根/包','包',8.00,12,10,NULL,'2026-10-08 09:00:00','2026-12-23 14:00:00'),(11,'CS-0011','网线钳','8P','把',55.00,2,2,NULL,'2026-10-08 09:00:00','2026-12-23 14:00:00'),(12,'CS-0012','白板笔','黑色','支',3.50,18,30,'库存低于预警下限','2026-10-08 09:00:00','2026-12-23 14:00:00'),(13,'CS-0013','激光笔','红光','支',28.00,2,10,'库存低于预警下限','2026-10-08 09:00:00','2026-12-23 14:00:00'),(14,'CS-0014','7号电池','碱性','节',2.00,50,40,NULL,'2026-10-08 09:00:00','2026-12-23 14:00:00'),(15,'CS-0015','酒精棉片','100片/盒','盒',9.00,14,10,NULL,'2026-10-08 09:00:00','2026-12-23 14:00:00'),(16,'CS-0016','无尘布','9×9英寸','包',15.00,7,10,'库存低于预警下限','2026-10-08 09:00:00','2026-12-23 14:00:00'),(17,'CS-0017','U盘','32GB USB3.0','个',32.00,10,5,NULL,'2026-10-08 09:00:00','2026-12-23 14:00:00'),(18,'CS-0018','HDMI线','2米','条',18.00,9,10,'库存低于预警下限','2026-10-08 09:00:00','2026-12-23 14:00:00'),(19,'CS-0019','电源插排','6位3米','个',45.00,5,5,NULL,'2026-10-08 09:00:00','2026-12-23 14:00:00'),(20,'CS-0020','绝缘胶带','电工PVC','卷',3.00,25,20,NULL,'2026-10-08 09:00:00','2026-12-23 14:00:00'),(21,'CS-0021','防静电手环','有线','个',12.00,6,10,'库存低于预警下限','2026-10-08 09:00:00','2026-12-23 14:00:00'),(22,'CS-0022','打印墨水','黑色 500ml','瓶',35.00,2,4,'库存低于预警下限','2026-10-08 09:00:00','2026-12-23 14:00:00');
/*!40000 ALTER TABLE `consumable` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `consumable_stock_record`
--

DROP TABLE IF EXISTS `consumable_stock_record`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `consumable_stock_record` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `record_no` varchar(32) NOT NULL COMMENT '出入库单号，唯一',
  `consumable_id` bigint NOT NULL COMMENT '耗材，关联 consumable.id',
  `record_type` varchar(16) NOT NULL COMMENT '记录类型：入库 / 领用出库',
  `quantity` int NOT NULL COMMENT '数量，大于 0',
  `unit_price` decimal(10,2) NOT NULL COMMENT '单价（元），大于 0',
  `total_amount` decimal(12,2) NOT NULL COMMENT '总金额（元）',
  `recipient_id` bigint DEFAULT NULL COMMENT '领用人，关联 sys_user.id，领用出库时填写',
  `operator_id` bigint DEFAULT NULL COMMENT '经办人，关联 sys_user.id',
  `operator_name` varchar(50) NOT NULL COMMENT '经办人姓名，写入时保存',
  `record_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '登记时间',
  `remark` varchar(300) DEFAULT NULL COMMENT '备注',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_csr_record_no` (`record_no`),
  KEY `idx_csr_type_time` (`record_type`,`record_time`),
  KEY `idx_csr_recipient_time` (`recipient_id`,`record_time`),
  KEY `idx_csr_consumable` (`consumable_id`),
  KEY `fk_csr_operator` (`operator_id`),
  CONSTRAINT `fk_csr_consumable` FOREIGN KEY (`consumable_id`) REFERENCES `consumable` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_csr_operator` FOREIGN KEY (`operator_id`) REFERENCES `sys_user` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_csr_recipient` FOREIGN KEY (`recipient_id`) REFERENCES `sys_user` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_csr_quantity` CHECK ((`quantity` > 0)),
  CONSTRAINT `chk_csr_record_type` CHECK ((`record_type` in (_utf8mb4'入库',_utf8mb4'领用出库'))),
  CONSTRAINT `chk_csr_total_amount` CHECK ((`total_amount` > 0)),
  CONSTRAINT `chk_csr_unit_price` CHECK ((`unit_price` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=45 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='耗材出入库记录表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `consumable_stock_record`
--

LOCK TABLES `consumable_stock_record` WRITE;
/*!40000 ALTER TABLE `consumable_stock_record` DISABLE KEYS */;
INSERT INTO `consumable_stock_record` VALUES (1,'RK-20261009-001',1,'入库',50,0.80,40.00,NULL,2,'林书瑶','2026-10-09 09:00:00','期初采购入库'),(2,'RK-20261009-002',2,'入库',6,320.00,1920.00,NULL,2,'林书瑶','2026-10-09 09:10:00',NULL),(3,'RK-20261009-003',3,'入库',20,24.50,490.00,NULL,2,'林书瑶','2026-10-09 09:20:00',NULL),(4,'RK-20261009-004',4,'入库',4,189.00,756.00,NULL,2,'林书瑶','2026-10-09 09:30:00',NULL),(5,'RK-20261009-005',5,'入库',5,39.00,195.00,NULL,2,'林书瑶','2026-10-09 09:40:00',NULL),(6,'RK-20261009-006',6,'入库',10,49.00,490.00,NULL,2,'林书瑶','2026-10-09 09:50:00',NULL),(7,'RK-20261009-007',7,'入库',10,68.00,680.00,NULL,2,'林书瑶','2026-10-09 10:00:00',NULL),(8,'RK-20261009-008',8,'入库',10,12.00,120.00,NULL,2,'林书瑶','2026-10-09 10:10:00',NULL),(9,'RK-20261010-009',9,'入库',150,1.50,225.00,NULL,3,'周明轩','2026-10-10 09:00:00',NULL),(10,'RK-20261010-010',10,'入库',20,8.00,160.00,NULL,3,'周明轩','2026-10-10 09:10:00',NULL),(11,'RK-20261010-011',11,'入库',4,55.00,220.00,NULL,3,'周明轩','2026-10-10 09:20:00',NULL),(12,'RK-20261010-012',12,'入库',30,3.50,105.00,NULL,3,'周明轩','2026-10-10 09:30:00',NULL),(13,'RK-20261010-013',13,'入库',6,28.00,168.00,NULL,3,'周明轩','2026-10-10 09:40:00',NULL),(14,'RK-20261010-014',14,'入库',60,2.00,120.00,NULL,3,'周明轩','2026-10-10 09:50:00',NULL),(15,'RK-20261010-015',15,'入库',20,9.00,180.00,NULL,3,'周明轩','2026-10-10 10:00:00',NULL),(16,'RK-20261012-016',16,'入库',12,15.00,180.00,NULL,2,'林书瑶','2026-10-12 09:00:00',NULL),(17,'RK-20261012-017',17,'入库',15,32.00,480.00,NULL,2,'林书瑶','2026-10-12 09:10:00',NULL),(18,'RK-20261012-018',18,'入库',15,18.00,270.00,NULL,2,'林书瑶','2026-10-12 09:20:00',NULL),(19,'RK-20261012-019',19,'入库',8,45.00,360.00,NULL,2,'林书瑶','2026-10-12 09:30:00',NULL),(20,'RK-20261012-020',20,'入库',30,3.00,90.00,NULL,2,'林书瑶','2026-10-12 09:40:00',NULL),(21,'RK-20261013-021',21,'入库',10,12.00,120.00,NULL,3,'周明轩','2026-10-13 09:00:00',NULL),(22,'RK-20261013-022',22,'入库',6,35.00,210.00,NULL,3,'周明轩','2026-10-13 09:10:00',NULL),(23,'CK-20261103-023',1,'领用出库',35,0.80,28.00,5,2,'林书瑶','2026-11-03 10:00:00','网络工程系教学领用'),(24,'CK-20261105-024',2,'领用出库',2,320.00,640.00,6,2,'林书瑶','2026-11-05 11:00:00','网络实验布线领用'),(25,'CK-20261110-025',3,'领用出库',15,24.50,367.50,7,3,'周明轩','2026-11-10 09:00:00','考试印制领用'),(26,'CK-20261112-026',4,'领用出库',1,189.00,189.00,8,3,'周明轩','2026-11-12 10:00:00','打印室领用'),(27,'CK-20261115-027',5,'领用出库',5,39.00,195.00,9,2,'林书瑶','2026-11-15 14:00:00','机房设备更换'),(28,'CK-20261118-028',6,'领用出库',4,49.00,196.00,10,2,'林书瑶','2026-11-18 09:00:00','机房设备更换'),(29,'CK-20261120-029',7,'领用出库',7,68.00,476.00,12,3,'周明轩','2026-11-20 15:00:00','电子工艺实训'),(30,'CK-20261124-030',8,'领用出库',2,12.00,24.00,5,3,'周明轩','2026-11-24 10:00:00','电子工艺实训'),(31,'CK-20261126-031',9,'领用出库',30,1.50,45.00,6,2,'林书瑶','2026-11-26 11:00:00','综合布线实验'),(32,'CK-20261128-032',10,'领用出库',8,8.00,64.00,7,2,'林书瑶','2026-11-28 14:00:00','综合布线实验'),(33,'CK-20261201-033',11,'领用出库',2,55.00,110.00,8,3,'周明轩','2026-12-01 09:30:00','网络工程系实训'),(34,'CK-20261203-034',12,'领用出库',12,3.50,42.00,9,3,'周明轩','2026-12-03 10:30:00','教学板书用'),(35,'CK-20261205-035',13,'领用出库',4,28.00,112.00,10,2,'林书瑶','2026-12-05 15:00:00','课堂演示用'),(36,'CK-20261207-036',14,'领用出库',10,2.00,20.00,12,2,'林书瑶','2026-12-07 09:00:00','无线话筒更换电池'),(37,'CK-20261209-037',15,'领用出库',6,9.00,54.00,5,3,'周明轩','2026-12-09 10:00:00','实训室清洁'),(38,'CK-20261211-038',16,'领用出库',5,15.00,75.00,6,3,'周明轩','2026-12-11 14:00:00','设备清洁'),(39,'CK-20261213-039',17,'领用出库',5,32.00,160.00,7,2,'林书瑶','2026-12-13 09:30:00','教学资料拷贝'),(40,'CK-20261215-040',18,'领用出库',6,18.00,108.00,8,2,'林书瑶','2026-12-15 10:00:00','多媒体设备连接线'),(41,'CK-20261217-041',19,'领用出库',3,45.00,135.00,9,3,'周明轩','2026-12-17 15:00:00','实训室设备供电'),(42,'CK-20261219-042',20,'领用出库',5,3.00,15.00,10,3,'周明轩','2026-12-19 09:00:00','电子工艺实训'),(43,'CK-20261221-043',21,'领用出库',4,12.00,48.00,12,2,'林书瑶','2026-12-21 10:00:00','硬件组装实训'),(44,'CK-20261223-044',22,'领用出库',4,35.00,140.00,5,2,'林书瑶','2026-12-23 14:00:00','打印室领用');
/*!40000 ALTER TABLE `consumable_stock_record` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `equipment`
--

DROP TABLE IF EXISTS `equipment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `equipment` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `equipment_code` varchar(32) NOT NULL COMMENT '设备编号，唯一',
  `equipment_name` varchar(100) NOT NULL COMMENT '设备名称',
  `category_code` varchar(50) NOT NULL COMMENT '设备类别，对应 sys_dict 中 equipment_category 的 dict_code',
  `model_spec` varchar(100) DEFAULT NULL COMMENT '规格型号',
  `room_id` bigint NOT NULL COMMENT '所属实训室，关联 lab_room.id',
  `status` varchar(16) NOT NULL DEFAULT '闲置' COMMENT '状态：在用 / 闲置 / 维修 / 报废',
  `purchase_date` date DEFAULT NULL COMMENT '购置日期',
  `unit_price` decimal(10,2) NOT NULL DEFAULT '0.00' COMMENT '单价（元），不小于 0',
  `remark` varchar(300) DEFAULT NULL COMMENT '备注',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间，更新时自动刷新',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_equipment_code` (`equipment_code`),
  KEY `idx_equipment_room_status` (`room_id`,`status`),
  KEY `idx_equipment_category` (`category_code`),
  CONSTRAINT `fk_equipment_room` FOREIGN KEY (`room_id`) REFERENCES `lab_room` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_equipment_status` CHECK ((`status` in (_utf8mb4'在用',_utf8mb4'闲置',_utf8mb4'维修',_utf8mb4'报废'))),
  CONSTRAINT `chk_equipment_unit_price` CHECK ((`unit_price` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=29 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='设备台账表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `equipment`
--

LOCK TABLES `equipment` WRITE;
/*!40000 ALTER TABLE `equipment` DISABLE KEYS */;
INSERT INTO `equipment` VALUES (1,'EQ-0001','台式计算机','EQ_COMPUTER','i5-12400/16GB/512GB',1,'在用','2024-03-12',4800.00,'公共机房','2026-09-10 09:00:00','2026-12-12 14:00:00'),(2,'EQ-0002','台式计算机','EQ_COMPUTER','i5-12400/16GB/512GB',1,'在用','2024-03-12',4800.00,NULL,'2026-09-10 09:05:00','2026-12-23 09:00:00'),(3,'EQ-0003','台式计算机','EQ_COMPUTER','i5-12400/16GB/512GB',1,'闲置','2024-03-12',4800.00,NULL,'2026-09-10 09:10:00','2026-12-09 15:00:00'),(4,'EQ-0004','笔记本计算机','EQ_COMPUTER','i7-1260P/32GB/1TB',2,'在用','2025-02-20',7200.00,'教学演示用','2026-09-10 09:15:00','2026-12-08 09:00:00'),(5,'EQ-0005','笔记本计算机','EQ_COMPUTER','i7-1260P/32GB/1TB',2,'维修','2025-02-20',7200.00,'显卡故障维修中','2026-09-10 09:20:00','2026-11-18 10:00:00'),(6,'EQ-0006','台式计算机','EQ_COMPUTER','i5-12400/16GB/512GB',2,'闲置','2024-03-12',4800.00,NULL,'2026-09-10 09:25:00','2026-09-10 09:25:00'),(7,'EQ-0007','机架式服务器','EQ_COMPUTER','PowerEdge R750/64GB',3,'在用','2023-06-15',26800.00,NULL,'2026-09-10 09:30:00','2026-11-09 16:00:00'),(8,'EQ-0008','交换机','EQ_NETWORK','S5735-L48T4X',3,'在用','2023-05-08',5200.00,'48 口千兆','2026-09-10 09:35:00','2026-11-12 09:30:00'),(9,'EQ-0009','路由器','EQ_NETWORK','AR6280',3,'维修','2023-05-08',8600.00,'端口损坏维修中','2026-09-10 09:40:00','2026-12-02 11:00:00'),(10,'EQ-0010','无线控制器','EQ_NETWORK','AC6508',3,'闲置','2023-05-08',9800.00,NULL,'2026-09-10 09:45:00','2026-09-10 09:45:00'),(11,'EQ-0011','防火墙','EQ_NETWORK','USG6555E',4,'在用','2023-05-08',12600.00,NULL,'2026-09-10 09:50:00','2026-11-15 10:00:00'),(12,'EQ-0012','数字示波器','EQ_INSTRUMENT','TBS1102C',5,'在用','2024-04-18',4200.00,NULL,'2026-09-10 09:55:00','2026-12-15 09:00:00'),(13,'EQ-0013','函数信号发生器','EQ_INSTRUMENT','DG1022Z',5,'闲置','2024-04-18',3600.00,NULL,'2026-09-10 10:00:00','2026-11-22 11:00:00'),(14,'EQ-0014','数字万用表','EQ_INSTRUMENT','Fluke 17B+',5,'在用','2024-04-18',980.00,NULL,'2026-09-10 10:05:00','2026-12-24 13:00:00'),(15,'EQ-0015','频谱分析仪','EQ_INSTRUMENT','DSA815',4,'报废','2022-08-10',15800.00,'已报废','2026-09-10 10:10:00','2026-12-01 10:00:00'),(16,'EQ-0016','激光投影仪','EQ_MULTIMEDIA','CB-FH06',9,'在用','2023-09-01',6800.00,NULL,'2026-09-10 10:15:00','2026-12-22 08:30:00'),(17,'EQ-0017','智慧黑板','EQ_MULTIMEDIA','86英寸',9,'在用','2023-09-01',19800.00,NULL,'2026-09-10 10:20:00','2026-12-12 16:00:00'),(18,'EQ-0018','激光投影仪','EQ_MULTIMEDIA','CB-FH06',8,'在用','2023-09-01',6800.00,NULL,'2026-09-10 10:25:00','2026-12-16 17:00:00'),(19,'EQ-0019','音响系统','EQ_MULTIMEDIA','2×150W',10,'闲置','2022-11-12',3600.00,NULL,'2026-09-10 10:30:00','2026-12-11 16:00:00'),(20,'EQ-0020','功放设备','EQ_MULTIMEDIA','2×300W',12,'报废','2021-10-20',2800.00,'已报废','2026-09-10 10:35:00','2026-11-20 15:00:00'),(21,'EQ-0021','台式计算机','EQ_COMPUTER','i7-12700/32GB/1TB',7,'在用','2025-01-10',6500.00,NULL,'2026-09-10 10:40:00','2026-12-10 10:00:00'),(22,'EQ-0022','机架式服务器','EQ_COMPUTER','PowerEdge R760/128GB',7,'在用','2025-01-10',42800.00,NULL,'2026-09-10 10:45:00','2026-11-26 16:30:00'),(23,'EQ-0023','交换机','EQ_NETWORK','S5735-L24T4X',12,'在用','2025-03-06',3600.00,NULL,'2026-09-10 10:50:00','2026-12-01 10:00:00'),(24,'EQ-0024','物联网网关','EQ_NETWORK','ABGW-100',6,'闲置','2024-06-01',2100.00,NULL,'2026-09-10 10:55:00','2026-12-14 15:00:00'),(25,'EQ-0025','传感器实验箱','EQ_INSTRUMENT','33种传感器',8,'闲置','2024-06-01',5200.00,NULL,'2026-09-10 11:00:00','2026-09-10 11:00:00'),(26,'EQ-0026','嵌入式开发板','EQ_INSTRUMENT','STM32F407',5,'在用','2024-04-18',680.00,NULL,'2026-09-10 11:05:00','2026-12-25 10:00:00'),(27,'EQ-0027','数字示波器','EQ_INSTRUMENT','TBS1102C',4,'报废','2022-08-10',4200.00,'已报废','2026-09-10 11:10:00','2026-09-10 11:10:00'),(28,'EQ-0028','多媒体中控','EQ_MULTIMEDIA','ZK-8000',12,'在用','2023-09-01',3200.00,NULL,'2026-09-10 11:15:00','2026-12-08 09:00:00');
/*!40000 ALTER TABLE `equipment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `equipment_borrow`
--

DROP TABLE IF EXISTS `equipment_borrow`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `equipment_borrow` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `borrow_no` varchar(32) NOT NULL COMMENT '借用单号，唯一',
  `equipment_id` bigint NOT NULL COMMENT '借用设备，关联 equipment.id',
  `borrower_id` bigint NOT NULL COMMENT '借用人，关联 sys_user.id',
  `handler_id` bigint DEFAULT NULL COMMENT '经办人，关联 sys_user.id',
  `borrow_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '借出时间',
  `due_time` datetime NOT NULL COMMENT '应还时间，不早于 borrow_time',
  `return_time` datetime DEFAULT NULL COMMENT '实际归还时间，未归还为空',
  `borrow_status` varchar(16) NOT NULL DEFAULT '借用中' COMMENT '借用状态：借用中 / 已归还',
  `purpose` varchar(200) DEFAULT NULL COMMENT '借用用途',
  `remark` varchar(300) DEFAULT NULL COMMENT '备注',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间，更新时自动刷新',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_borrow_no` (`borrow_no`),
  KEY `idx_borrow_borrower_status_due` (`borrower_id`,`borrow_status`,`due_time`),
  KEY `idx_borrow_status_due` (`borrow_status`,`due_time`),
  KEY `idx_borrow_equipment` (`equipment_id`),
  KEY `fk_borrow_handler` (`handler_id`),
  CONSTRAINT `fk_borrow_borrower` FOREIGN KEY (`borrower_id`) REFERENCES `sys_user` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_borrow_equipment` FOREIGN KEY (`equipment_id`) REFERENCES `equipment` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_borrow_handler` FOREIGN KEY (`handler_id`) REFERENCES `sys_user` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_borrow_due_time` CHECK ((`due_time` >= `borrow_time`)),
  CONSTRAINT `chk_borrow_status` CHECK ((`borrow_status` in (_utf8mb4'借用中',_utf8mb4'已归还')))
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='设备借用归还记录表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `equipment_borrow`
--

LOCK TABLES `equipment_borrow` WRITE;
/*!40000 ALTER TABLE `equipment_borrow` DISABLE KEYS */;
INSERT INTO `equipment_borrow` VALUES (1,'BR-20261101-001',7,5,2,'2026-11-03 09:00:00','2026-11-10 09:00:00','2026-11-09 16:00:00','已归还','教学演示','按时归还','2026-11-03 09:00:00','2026-11-09 16:00:00'),(2,'BR-20261102-002',8,6,3,'2026-11-05 10:00:00','2026-11-12 10:00:00','2026-11-12 09:30:00','已归还','网络实验',NULL,'2026-11-05 10:00:00','2026-11-12 09:30:00'),(3,'BR-20261103-003',11,7,2,'2026-11-08 14:00:00','2026-11-15 14:00:00','2026-11-15 10:00:00','已归还','网络安全课程实验',NULL,'2026-11-08 14:00:00','2026-11-15 10:00:00'),(4,'BR-20261104-004',17,8,4,'2026-11-12 08:30:00','2026-11-19 08:30:00','2026-11-18 17:00:00','已归还','课堂演示',NULL,'2026-11-12 08:30:00','2026-11-18 17:00:00'),(5,'BR-20261105-005',13,9,3,'2026-11-15 13:00:00','2026-11-22 13:00:00','2026-11-22 11:00:00','已归还','电路实验',NULL,'2026-11-15 13:00:00','2026-11-22 11:00:00'),(6,'BR-20261106-006',22,10,2,'2026-11-20 09:00:00','2026-11-27 09:00:00','2026-11-26 16:30:00','已归还','大数据课程实验',NULL,'2026-11-20 09:00:00','2026-11-26 16:30:00'),(7,'BR-20261107-007',23,12,4,'2026-11-24 15:00:00','2026-12-01 15:00:00','2026-12-01 10:00:00','已归还','网络工程实训',NULL,'2026-11-24 15:00:00','2026-12-01 10:00:00'),(8,'BR-20261108-008',18,5,3,'2026-11-28 09:30:00','2026-12-05 09:30:00','2026-12-04 17:00:00','已归还','多媒体教学',NULL,'2026-11-28 09:30:00','2026-12-04 17:00:00'),(9,'BR-20261109-009',28,6,2,'2026-12-01 10:00:00','2026-12-08 10:00:00','2026-12-08 09:00:00','已归还','实训室活动',NULL,'2026-12-01 10:00:00','2026-12-08 09:00:00'),(10,'BR-20261110-010',3,7,4,'2026-12-03 14:00:00','2026-12-10 14:00:00','2026-12-09 15:00:00','已归还','课程设计',NULL,'2026-12-03 14:00:00','2026-12-09 15:00:00'),(11,'BR-20261111-011',19,8,3,'2026-12-05 09:00:00','2026-12-12 09:00:00','2026-12-11 16:00:00','已归还','文艺活动',NULL,'2026-12-05 09:00:00','2026-12-11 16:00:00'),(12,'BR-20261112-012',24,9,2,'2026-12-08 11:00:00','2026-12-15 11:00:00','2026-12-14 15:00:00','已归还','物联网实验',NULL,'2026-12-08 11:00:00','2026-12-14 15:00:00'),(13,'BR-20261213-013',4,10,3,'2026-12-08 09:00:00','2026-12-15 09:00:00',NULL,'借用中','科研项目','已超期，待催还','2026-12-08 09:00:00','2026-12-08 09:00:00'),(14,'BR-20261214-014',21,5,4,'2026-12-10 10:00:00','2026-12-18 10:00:00',NULL,'借用中','课程设计','已超期，待催还','2026-12-10 10:00:00','2026-12-10 10:00:00'),(15,'BR-20261215-015',1,6,2,'2026-12-12 14:00:00','2026-12-20 14:00:00',NULL,'借用中','教学演示','已超期，待催还','2026-12-12 14:00:00','2026-12-12 14:00:00'),(16,'BR-20261216-016',12,7,3,'2026-12-15 09:00:00','2026-12-26 09:00:00',NULL,'借用中','电子技术实验','已超期，待催还','2026-12-15 09:00:00','2026-12-15 09:00:00'),(17,'BR-20261217-017',16,8,4,'2026-12-22 08:30:00','2026-12-29 08:30:00',NULL,'借用中','公开课',NULL,'2026-12-22 08:30:00','2026-12-22 08:30:00'),(18,'BR-20261218-018',2,9,2,'2026-12-23 09:00:00','2026-12-30 09:00:00',NULL,'借用中','期末考试辅导',NULL,'2026-12-23 09:00:00','2026-12-23 09:00:00'),(19,'BR-20261219-019',14,12,3,'2026-12-24 13:00:00','2027-01-05 13:00:00',NULL,'借用中','电工实验',NULL,'2026-12-24 13:00:00','2026-12-24 13:00:00'),(20,'BR-20261220-020',26,5,4,'2026-12-25 10:00:00','2027-01-03 10:00:00',NULL,'借用中','嵌入式课程实验',NULL,'2026-12-25 10:00:00','2026-12-25 10:00:00'),(21,'BR-20261221-021',18,10,2,'2026-12-10 09:00:00','2026-12-17 09:00:00','2026-12-16 17:00:00','已归还','多媒体教学',NULL,'2026-12-10 09:00:00','2026-12-16 17:00:00'),(22,'BR-20261222-022',17,12,4,'2026-12-06 13:30:00','2026-12-13 13:30:00','2026-12-12 16:00:00','已归还','教学展示',NULL,'2026-12-06 13:30:00','2026-12-12 16:00:00');
/*!40000 ALTER TABLE `equipment_borrow` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `equipment_status_log`
--

DROP TABLE IF EXISTS `equipment_status_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `equipment_status_log` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `equipment_id` bigint NOT NULL COMMENT '设备，关联 equipment.id',
  `before_status` varchar(16) NOT NULL COMMENT '变更前状态',
  `after_status` varchar(16) NOT NULL COMMENT '变更后状态',
  `change_reason` varchar(300) NOT NULL COMMENT '变更原因',
  `operator_id` bigint DEFAULT NULL COMMENT '操作人，关联 sys_user.id',
  `operator_name` varchar(50) NOT NULL COMMENT '操作人姓名，写入时保存',
  `change_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '变更时间',
  PRIMARY KEY (`id`),
  KEY `idx_esl_equip_time` (`equipment_id`,`change_time`),
  KEY `idx_esl_operator` (`operator_id`),
  CONSTRAINT `fk_esl_equipment` FOREIGN KEY (`equipment_id`) REFERENCES `equipment` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_esl_operator` FOREIGN KEY (`operator_id`) REFERENCES `sys_user` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_esl_after_status` CHECK ((`after_status` in (_utf8mb4'在用',_utf8mb4'闲置',_utf8mb4'维修',_utf8mb4'报废'))),
  CONSTRAINT `chk_esl_before_status` CHECK ((`before_status` in (_utf8mb4'在用',_utf8mb4'闲置',_utf8mb4'维修',_utf8mb4'报废')))
) ENGINE=InnoDB AUTO_INCREMENT=36 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='设备状态变更记录表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `equipment_status_log`
--

LOCK TABLES `equipment_status_log` WRITE;
/*!40000 ALTER TABLE `equipment_status_log` DISABLE KEYS */;
INSERT INTO `equipment_status_log` VALUES (1,1,'闲置','在用','设备借出（借用单 BR-20261215-015）',2,'林书瑶','2026-12-12 14:00:00'),(2,2,'闲置','在用','设备借出（借用单 BR-20261218-018）',3,'周明轩','2026-12-23 09:00:00'),(3,3,'闲置','在用','设备借出（借用单 BR-20261110-010）',4,'许清嘉','2026-12-03 14:00:00'),(4,3,'在用','闲置','设备归还验收（借用单 BR-20261110-010）',4,'许清嘉','2026-12-09 15:00:00'),(5,4,'闲置','在用','设备借出（借用单 BR-20261213-013）',3,'周明轩','2026-12-08 09:00:00'),(6,5,'在用','维修','显卡故障，送修',4,'许清嘉','2026-11-18 10:00:00'),(7,7,'闲置','在用','设备借出（借用单 BR-20261101-001）',2,'林书瑶','2026-11-03 09:00:00'),(8,7,'在用','闲置','设备归还验收（借用单 BR-20261101-001）',2,'林书瑶','2026-11-09 16:00:00'),(9,8,'闲置','在用','设备借出（借用单 BR-20261102-002）',3,'周明轩','2026-11-05 10:00:00'),(10,8,'在用','闲置','设备归还验收（借用单 BR-20261102-002）',3,'周明轩','2026-11-12 09:30:00'),(11,9,'在用','维修','端口损坏，送修',2,'林书瑶','2026-12-02 11:00:00'),(12,11,'闲置','在用','设备借出（借用单 BR-20261103-003）',2,'林书瑶','2026-11-08 14:00:00'),(13,11,'在用','闲置','设备归还验收（借用单 BR-20261103-003）',2,'林书瑶','2026-11-15 10:00:00'),(14,12,'闲置','在用','设备借出（借用单 BR-20261216-016）',3,'周明轩','2026-12-15 09:00:00'),(15,13,'在用','闲置','设备归还验收（借用单 BR-20261105-005）',3,'周明轩','2026-11-22 11:00:00'),(16,14,'闲置','在用','设备借出（借用单 BR-20261219-019）',3,'周明轩','2026-12-24 13:00:00'),(17,15,'在用','维修','无法开机，送修',4,'许清嘉','2026-10-12 09:00:00'),(18,15,'维修','报废','维修费用过高，申请报废',1,'叶知秋','2026-12-01 10:00:00'),(19,16,'闲置','在用','设备借出（借用单 BR-20261217-017）',4,'许清嘉','2026-12-22 08:30:00'),(20,17,'闲置','在用','设备借出（借用单 BR-20261104-004）',4,'许清嘉','2026-11-12 08:30:00'),(21,17,'在用','闲置','设备归还验收（借用单 BR-20261104-004）',4,'许清嘉','2026-11-18 17:00:00'),(22,18,'闲置','在用','设备借出（借用单 BR-20261108-008）',3,'周明轩','2026-11-28 09:30:00'),(23,18,'在用','闲置','设备归还验收（借用单 BR-20261108-008）',3,'周明轩','2026-12-04 17:00:00'),(24,19,'在用','闲置','设备归还验收（借用单 BR-20261111-011）',3,'周明轩','2026-12-11 16:00:00'),(25,20,'在用','维修','功放无输出，送修',4,'许清嘉','2026-09-10 10:00:00'),(26,20,'维修','报废','主板损坏，申请报废',1,'叶知秋','2026-11-20 15:00:00'),(27,21,'闲置','在用','设备借出（借用单 BR-20261214-014）',4,'许清嘉','2026-12-10 10:00:00'),(28,22,'闲置','在用','设备借出（借用单 BR-20261106-006）',2,'林书瑶','2026-11-20 09:00:00'),(29,22,'在用','闲置','设备归还验收（借用单 BR-20261106-006）',2,'林书瑶','2026-11-26 16:30:00'),(30,23,'闲置','在用','设备借出（借用单 BR-20261107-007）',4,'许清嘉','2026-11-24 15:00:00'),(31,23,'在用','闲置','设备归还验收（借用单 BR-20261107-007）',4,'许清嘉','2026-12-01 10:00:00'),(32,24,'在用','闲置','设备归还验收（借用单 BR-20261112-012）',2,'林书瑶','2026-12-14 15:00:00'),(33,26,'闲置','在用','设备借出（借用单 BR-20261220-020）',4,'许清嘉','2026-12-25 10:00:00'),(34,28,'闲置','在用','设备借出（借用单 BR-20261109-009）',2,'林书瑶','2026-12-01 10:00:00'),(35,28,'在用','闲置','设备归还验收（借用单 BR-20261109-009）',2,'林书瑶','2026-12-08 09:00:00');
/*!40000 ALTER TABLE `equipment_status_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `fixed_asset`
--

DROP TABLE IF EXISTS `fixed_asset`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `fixed_asset` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `asset_code` varchar(32) NOT NULL COMMENT '资产编号，唯一',
  `asset_name` varchar(100) NOT NULL COMMENT '资产名称',
  `asset_category` varchar(50) NOT NULL COMMENT '资产类别，对应 sys_dict 中 asset_category 的 dict_code',
  `purchase_date` date NOT NULL COMMENT '购置日期',
  `purchase_year` smallint GENERATED ALWAYS AS (year(`purchase_date`)) STORED COMMENT '购置年份，生成列：GENERATED ALWAYS AS (YEAR(purchase_date)) STORED',
  `department` varchar(64) NOT NULL COMMENT '使用部门',
  `original_value` decimal(12,2) NOT NULL COMMENT '原值（元），大于 0',
  `useful_life_years` int NOT NULL DEFAULT '5' COMMENT '预计使用年限（年），大于 0',
  `room_id` bigint DEFAULT NULL COMMENT '存放实训室，关联 lab_room.id，可为空',
  `remark` varchar(300) DEFAULT NULL COMMENT '备注',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间，更新时自动刷新',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_fixed_asset_code` (`asset_code`),
  KEY `idx_asset_cat_year_dept` (`asset_category`,`purchase_year`,`department`),
  KEY `idx_asset_room` (`room_id`),
  CONSTRAINT `fk_asset_room` FOREIGN KEY (`room_id`) REFERENCES `lab_room` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_asset_original_value` CHECK ((`original_value` > 0)),
  CONSTRAINT `chk_asset_useful_life` CHECK ((`useful_life_years` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='固定资产卡片表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `fixed_asset`
--

LOCK TABLES `fixed_asset` WRITE;
/*!40000 ALTER TABLE `fixed_asset` DISABLE KEYS */;
INSERT INTO `fixed_asset` (`id`, `asset_code`, `asset_name`, `asset_category`, `purchase_date`, `department`, `original_value`, `useful_life_years`, `room_id`, `remark`, `created_at`, `updated_at`) VALUES (1,'FA-2020-001','机房台式计算机（第一批）','AS_ELECTRONIC','2020-03-15','信息工程学院',288000.00,6,1,'60 台公共机房设备','2026-09-12 09:00:00','2026-09-12 09:00:00'),(2,'FA-2021-002','网络核心交换机','AS_ELECTRONIC','2021-05-20','网络工程系',52000.00,8,3,NULL,'2026-09-12 09:05:00','2026-09-12 09:05:00'),(3,'FA-2021-003','网络安全防火墙','AS_ELECTRONIC','2021-06-08','网络工程系',48000.00,8,4,NULL,'2026-09-12 09:10:00','2026-09-12 09:10:00'),(4,'FA-2022-004','图形工作站','AS_ELECTRONIC','2022-04-12','计算机科学系',96000.00,5,7,NULL,'2026-09-12 09:15:00','2026-09-12 09:15:00'),(5,'FA-2022-005','人工智能训练服务器','AS_ELECTRONIC','2022-09-01','信息工程学院',135000.00,5,8,NULL,'2026-09-12 09:20:00','2026-09-12 09:20:00'),(6,'FA-2023-006','示波器（教学套件）','AS_INSTRUMENT','2023-03-10','信息工程学院',42000.00,8,5,NULL,'2026-09-12 09:25:00','2026-09-12 09:25:00'),(7,'FA-2023-007','频谱分析仪','AS_INSTRUMENT','2023-03-10','信息工程学院',16800.00,8,4,NULL,'2026-09-12 09:30:00','2026-09-12 09:30:00'),(8,'FA-2023-008','传感器实验平台','AS_INSTRUMENT','2023-07-18','信息工程学院',65000.00,8,8,NULL,'2026-09-12 09:35:00','2026-09-12 09:35:00'),(9,'FA-2024-009','嵌入式开发套件','AS_INSTRUMENT','2024-02-26','信息工程学院',38000.00,5,5,NULL,'2026-09-12 09:40:00','2026-09-12 09:40:00'),(10,'FA-2024-010','多媒体投影设备','AS_ELECTRONIC','2024-01-15','信息工程学院',34000.00,6,9,NULL,'2026-09-12 09:45:00','2026-09-12 09:45:00'),(11,'FA-2024-011','智慧黑板','AS_ELECTRONIC','2024-01-15','信息工程学院',59400.00,6,9,NULL,'2026-09-12 09:50:00','2026-09-12 09:50:00'),(12,'FA-2024-012','音响扩声系统','AS_ELECTRONIC','2024-05-20','信息工程学院',18000.00,6,10,NULL,'2026-09-12 09:55:00','2026-09-12 09:55:00'),(13,'FA-2025-013','物联网实验网关','AS_ELECTRONIC','2025-03-05','信息工程学院',42000.00,5,6,NULL,'2026-09-12 10:00:00','2026-09-12 10:00:00'),(14,'FA-2025-014','实训室电脑桌（60 工位）','AS_FURNITURE','2025-04-10','实训中心',36000.00,10,1,NULL,'2026-09-12 10:05:00','2026-09-12 10:05:00'),(15,'FA-2025-015','实训室电脑椅（120 把）','AS_FURNITURE','2025-04-10','实训中心',24000.00,10,1,NULL,'2026-09-12 10:10:00','2026-09-12 10:10:00'),(16,'FA-2023-016','教师讲台桌','AS_FURNITURE','2023-09-01','实训中心',4500.00,10,2,NULL,'2026-09-12 10:15:00','2026-09-12 10:15:00'),(17,'FA-2023-017','学生实验台（20 张）','AS_FURNITURE','2023-09-01','实训中心',30000.00,10,5,NULL,'2026-09-12 10:20:00','2026-09-12 10:20:00'),(18,'FA-2024-018','资料柜（8 组）','AS_FURNITURE','2024-08-15','实训中心',9600.00,10,10,NULL,'2026-09-12 10:25:00','2026-09-12 10:25:00'),(19,'FA-2024-019','服务器机柜','AS_FURNITURE','2024-08-15','实训中心',7200.00,10,7,NULL,'2026-09-12 10:30:00','2026-09-12 10:30:00'),(20,'FA-2024-020','虚拟化平台软件','AS_SOFTWARE','2024-10-01','信息工程学院',88000.00,5,NULL,'永久授权','2026-09-12 10:35:00','2026-09-12 10:35:00'),(21,'FA-2025-021','实训室预约管理系统','AS_SOFTWARE','2025-01-10','实训中心',52000.00,5,NULL,NULL,'2026-09-12 10:40:00','2026-09-12 10:40:00'),(22,'FA-2025-022','教学管理系统','AS_SOFTWARE','2025-01-10','实训中心',66000.00,5,NULL,NULL,'2026-09-12 10:45:00','2026-09-12 10:45:00'),(23,'FA-2025-023','数据库实验平台软件','AS_SOFTWARE','2025-06-18','计算机科学系',45000.00,5,NULL,NULL,'2026-09-12 10:50:00','2026-09-12 10:50:00'),(24,'FA-2026-024','网络安全攻防演练平台','AS_SOFTWARE','2026-03-01','网络工程系',78000.00,5,NULL,NULL,'2026-09-12 10:55:00','2026-09-12 10:55:00');
/*!40000 ALTER TABLE `fixed_asset` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lab_room`
--

DROP TABLE IF EXISTS `lab_room`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lab_room` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `room_code` varchar(32) NOT NULL COMMENT '实训室编号，唯一',
  `room_name` varchar(100) NOT NULL COMMENT '实训室名称',
  `building` varchar(64) DEFAULT NULL COMMENT '所在楼栋',
  `floor_no` varchar(20) NOT NULL COMMENT '所在楼层',
  `capacity` int NOT NULL COMMENT '容纳人数，大于 0',
  `status` varchar(16) NOT NULL DEFAULT '可用' COMMENT '状态：可用 / 维修 / 停用',
  `occupancy_info` varchar(200) DEFAULT '当前空闲' COMMENT '当前占用情况说明',
  `remark` varchar(300) DEFAULT NULL COMMENT '备注',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间，更新时自动刷新',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_lab_room_code` (`room_code`),
  KEY `idx_lab_room_floor_status` (`floor_no`,`status`),
  CONSTRAINT `chk_lab_room_capacity` CHECK ((`capacity` > 0)),
  CONSTRAINT `chk_lab_room_status` CHECK ((`status` in (_utf8mb4'可用',_utf8mb4'维修',_utf8mb4'停用')))
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='实训室表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lab_room`
--

LOCK TABLES `lab_room` WRITE;
/*!40000 ALTER TABLE `lab_room` DISABLE KEYS */;
INSERT INTO `lab_room` VALUES (1,'R101','计算机基础实训室','实训楼A','1',60,'可用','当前空闲','公共基础机房','2026-09-05 09:00:00','2026-12-20 09:15:00'),(2,'R102','软件工程实训室','实训楼A','1',50,'可用','第3-4节有课',NULL,'2026-09-05 09:05:00','2026-12-20 09:15:00'),(3,'R201','网络工程实训室','实训楼A','2',45,'可用','当前空闲',NULL,'2026-09-05 09:10:00','2026-09-05 09:10:00'),(4,'R202','网络安全实训室','实训楼A','2',40,'维修','设备检修中，暂停预约','部分网络设备维修中','2026-09-05 09:15:00','2026-12-26 10:20:00'),(5,'R301','嵌入式实训室','实训楼B','3',40,'可用','全天有课',NULL,'2026-09-05 09:20:00','2026-09-05 09:20:00'),(6,'R302','物联网实训室','实训楼B','3',36,'停用','暂停使用','实训室改造中','2026-09-05 09:25:00','2026-11-30 16:00:00'),(7,'R401','大数据实训室','实训楼B','4',50,'可用','当前空闲',NULL,'2026-09-05 09:30:00','2026-09-05 09:30:00'),(8,'R402','人工智能实训室','实训楼B','4',40,'可用','第5-6节有课',NULL,'2026-09-05 09:35:00','2026-09-05 09:35:00'),(9,'R501','多媒体机房','信息楼','5',80,'可用','当前空闲','大型公共机房','2026-09-05 09:40:00','2026-09-05 09:40:00'),(10,'R502','创新创业实训室','信息楼','5',30,'可用','第1-2节有课',NULL,'2026-09-05 09:45:00','2026-09-05 09:45:00'),(11,'R601','电子工艺实训室','信息楼','6',35,'维修','焊接设备维护中，暂停使用','电烙铁等设备检修','2026-09-05 09:50:00','2026-12-10 08:30:00'),(12,'R602','综合实训室','信息楼','6',55,'可用','当前空闲',NULL,'2026-09-05 09:55:00','2026-09-05 09:55:00');
/*!40000 ALTER TABLE `lab_room` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sys_dict`
--

DROP TABLE IF EXISTS `sys_dict`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sys_dict` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `dict_type` varchar(50) NOT NULL COMMENT '字典类型，如 equipment_category、asset_category',
  `dict_code` varchar(50) NOT NULL COMMENT '字典项编码，同一类型下唯一',
  `dict_name` varchar(100) NOT NULL COMMENT '字典项名称',
  `sort_order` int NOT NULL DEFAULT '0' COMMENT '排序号',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态：1 启用，0 停用',
  `remark` varchar(200) DEFAULT NULL COMMENT '备注',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_dict_type_code` (`dict_type`,`dict_code`),
  KEY `idx_dict_type_status` (`dict_type`,`status`),
  CONSTRAINT `chk_sys_dict_status` CHECK ((`status` in (0,1)))
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='数据字典表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sys_dict`
--

LOCK TABLES `sys_dict` WRITE;
/*!40000 ALTER TABLE `sys_dict` DISABLE KEYS */;
INSERT INTO `sys_dict` VALUES (1,'equipment_category','EQ_COMPUTER','计算机设备',1,1,'台式机、笔记本、服务器等','2026-09-02 09:00:00'),(2,'equipment_category','EQ_NETWORK','网络设备',2,1,'交换机、路由器、防火墙等','2026-09-02 09:00:00'),(3,'equipment_category','EQ_INSTRUMENT','电子仪器',3,1,'示波器、信号发生器、万用表等','2026-09-02 09:00:00'),(4,'equipment_category','EQ_MULTIMEDIA','多媒体设备',4,1,'投影仪、智慧黑板、音响等','2026-09-02 09:00:00'),(5,'asset_category','AS_ELECTRONIC','电子设备',1,1,'计算机、网络及多媒体设备','2026-09-02 09:00:00'),(6,'asset_category','AS_INSTRUMENT','仪器仪表',2,1,'电子测量与实验仪器','2026-09-02 09:00:00'),(7,'asset_category','AS_FURNITURE','家具用具',3,1,'桌椅、柜架等','2026-09-02 09:00:00'),(8,'asset_category','AS_SOFTWARE','软件资产',4,1,'平台软件与授权','2026-09-02 09:00:00'),(9,'borrow_purpose','BP_TEACHING','教学实验',1,1,'课程教学与实验','2026-09-02 09:00:00'),(10,'borrow_purpose','BP_RESEARCH','科研项目',2,1,'科研课题使用','2026-09-02 09:00:00'),(11,'borrow_purpose','BP_CONTEST','竞赛集训',3,1,'学科竞赛备赛','2026-09-02 09:00:00'),(12,'borrow_purpose','BP_TRAINING','对外培训',4,1,'社会培训服务','2026-09-02 09:00:00'),(13,'borrow_purpose','BP_OTHER','其他',5,0,'已停用，历史数据保留','2026-09-02 09:00:00');
/*!40000 ALTER TABLE `sys_dict` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sys_oper_log`
--

DROP TABLE IF EXISTS `sys_oper_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sys_oper_log` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `operator_id` bigint DEFAULT NULL COMMENT '操作人，关联 sys_user.id',
  `operator_name` varchar(50) NOT NULL COMMENT '操作人姓名，写入时保存',
  `module_name` varchar(50) NOT NULL COMMENT '所属模块',
  `oper_type` varchar(32) NOT NULL COMMENT '操作类型，如登录、新增、修改、删除',
  `oper_content` varchar(500) NOT NULL COMMENT '操作内容',
  `request_ip` varchar(45) DEFAULT NULL COMMENT '客户端 IP',
  `oper_result` varchar(16) NOT NULL DEFAULT '成功' COMMENT '操作结果：成功 / 失败',
  `oper_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  PRIMARY KEY (`id`),
  KEY `idx_oper_log_module_time` (`module_name`,`oper_time`),
  KEY `idx_oper_log_operator` (`operator_id`,`oper_time`),
  CONSTRAINT `fk_oper_log_operator` FOREIGN KEY (`operator_id`) REFERENCES `sys_user` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_oper_log_result` CHECK ((`oper_result` in (_utf8mb4'成功',_utf8mb4'失败')))
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='操作日志表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sys_oper_log`
--

LOCK TABLES `sys_oper_log` WRITE;
/*!40000 ALTER TABLE `sys_oper_log` DISABLE KEYS */;
INSERT INTO `sys_oper_log` VALUES (1,1,'叶知秋','系统设置','新增','新增用户 t_gao（高文博）','192.168.10.21','成功','2026-12-20 08:30:00'),(2,2,'林书瑶','实训室管理','修改','修改 108 软件工程实训室占用情况为“第3-4节有课”','10.10.20.11','成功','2026-12-20 09:15:00'),(3,3,'周明轩','设备管理','新增','登记设备 EQ-0014 数字万用表','10.10.20.12','成功','2026-12-20 10:05:00'),(4,4,'许清嘉','设备借用','新增','登记借用单 BR-20261217-017','10.10.20.13','成功','2026-12-22 08:35:00'),(5,2,'林书瑶','设备借用','修改','归还设备 EQ-0028，借用单 BR-20261109-009 状态改为已归还','10.10.20.11','成功','2026-12-08 09:05:00'),(6,3,'周明轩','固定资产管理','新增','登记固定资产 FA-2024-012','10.10.20.12','成功','2026-12-21 09:40:00'),(7,4,'许清嘉','资产盘点','新增','完成资产盘点单 INV-2026-0024','10.10.20.13','成功','2026-12-01 17:20:00'),(8,2,'林书瑶','耗材管理','新增','耗材入库 CS-0017 U盘 32GB，数量 15','10.10.20.11','成功','2026-10-12 09:10:00'),(9,3,'周明轩','耗材管理','修改','耗材 CS-0005 有线鼠标领用出库 5 个','10.10.20.12','成功','2026-11-15 14:05:00'),(10,1,'叶知秋','系统设置','修改','停用用户 t_he（何俊杰）','192.168.10.21','成功','2026-12-24 11:00:00'),(11,NULL,'未知用户','登录','登录','账号 zhangsan 登录失败：账号不存在','203.0.113.57','失败','2026-12-24 18:22:00'),(12,10,'郑雅涵','登录','登录','用户 t_zheng 登录系统','10.10.30.45','成功','2026-12-25 08:02:00'),(13,8,'孙若曦','设备借用','新增','提交设备借用申请：示波器 EQ-0012','10.10.30.52','成功','2026-12-15 08:50:00'),(14,3,'周明轩','设备借用','修改','归还设备 EQ-0016 失败：借用单 BR-20261217-017 仍为借用中','10.10.20.12','失败','2026-12-25 16:10:00'),(15,1,'叶知秋','系统设置','导出','导出操作日志 2026-12 月报表','192.168.10.21','成功','2026-12-26 09:30:00'),(16,2,'林书瑶','实训室管理','修改','将 202 网络安全实训室状态改为维修','10.10.20.11','成功','2026-12-26 10:20:00');
/*!40000 ALTER TABLE `sys_oper_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sys_role`
--

DROP TABLE IF EXISTS `sys_role`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sys_role` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `role_code` varchar(32) NOT NULL COMMENT '角色编码：SYS_ADMIN / LAB_ADMIN / TEACHER，唯一',
  `role_name` varchar(50) NOT NULL COMMENT '角色名称：系统管理员 / 实训室管理员 / 任课教师',
  `permission_scope` text COMMENT '角色的菜单和操作权限配置，只能在该角色固定权限范围内关闭部分权限',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态：1 启用，0 停用',
  `remark` varchar(200) DEFAULT NULL COMMENT '说明',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_sys_role_code` (`role_code`),
  CONSTRAINT `chk_sys_role_status` CHECK ((`status` in (0,1)))
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='角色表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sys_role`
--

LOCK TABLES `sys_role` WRITE;
/*!40000 ALTER TABLE `sys_role` DISABLE KEYS */;
INSERT INTO `sys_role` VALUES (1,'SYS_ADMIN','系统管理员','{\"menus\":[\"dashboard\",\"room\",\"equipment\",\"borrow\",\"asset\",\"consumable\",\"system\"],\"actions\":[\"view\",\"add\",\"edit\",\"delete\",\"export\",\"audit\"]}',1,'拥有系统全部菜单与操作权限','2026-09-01 08:00:00'),(2,'LAB_ADMIN','实训室管理员','{\"menus\":[\"dashboard\",\"room\",\"equipment\",\"borrow\",\"asset\",\"consumable\"],\"actions\":[\"view\",\"add\",\"edit\",\"borrow\",\"return\",\"inventory\",\"stock\"]}',1,'负责实训室、设备、资产与耗材的日常管理','2026-09-01 08:00:00'),(3,'TEACHER','任课教师','{\"menus\":[\"dashboard\",\"room\",\"equipment\",\"borrow\",\"asset\",\"consumable\"],\"actions\":[\"view\",\"borrow\",\"return\"]}',1,'查看实训资源并办理设备借用归还','2026-09-01 08:00:00');
/*!40000 ALTER TABLE `sys_role` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sys_user`
--

DROP TABLE IF EXISTS `sys_user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sys_user` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `username` varchar(50) NOT NULL COMMENT '登录账号，唯一',
  `password_hash` varchar(100) NOT NULL COMMENT '加密后的密码，不存明文',
  `real_name` varchar(50) NOT NULL COMMENT '姓名',
  `phone` varchar(20) DEFAULT NULL COMMENT '联系电话',
  `department` varchar(64) DEFAULT NULL COMMENT '所属院系或部门',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态：1 启用，0 停用；用户只停用，不物理删除',
  `token_version` int NOT NULL DEFAULT '0' COMMENT '令牌版本号',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间，更新时自动刷新',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_sys_user_username` (`username`),
  KEY `idx_sys_user_status` (`status`),
  CONSTRAINT `chk_sys_user_status` CHECK ((`status` in (0,1))),
  CONSTRAINT `chk_sys_user_token_version` CHECK ((`token_version` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sys_user`
--

LOCK TABLES `sys_user` WRITE;
/*!40000 ALTER TABLE `sys_user` DISABLE KEYS */;
INSERT INTO `sys_user` VALUES (1,'admin','$2a$10$zk3PDoycPaVFxeiwKLyfIOwxXJ2jB4tQTJnd0HA2qJvmZlvK4gidO','叶知秋','13800001001','实训中心',1,0,'2026-09-01 09:00:00','2026-09-01 09:00:00'),(2,'labadmin01','$2a$10$zk3PDoycPaVFxeiwKLyfIOwxXJ2jB4tQTJnd0HA2qJvmZlvK4gidO','林书瑶','13800001002','信息工程学院',1,1,'2026-09-01 09:05:00','2026-09-01 09:05:00'),(3,'labadmin02','$2a$10$zk3PDoycPaVFxeiwKLyfIOwxXJ2jB4tQTJnd0HA2qJvmZlvK4gidO','周明轩','13800001003','信息工程学院',1,2,'2026-09-01 09:10:00','2026-09-01 09:10:00'),(4,'labadmin03','$2a$10$zk3PDoycPaVFxeiwKLyfIOwxXJ2jB4tQTJnd0HA2qJvmZlvK4gidO','许清嘉','13800001004','计算机科学系',1,1,'2026-09-01 09:15:00','2026-09-01 09:15:00'),(5,'t_chen','$2a$10$zk3PDoycPaVFxeiwKLyfIOwxXJ2jB4tQTJnd0HA2qJvmZlvK4gidO','陈思远','13800001005','计算机科学系',1,0,'2026-09-01 09:20:00','2026-09-01 09:20:00'),(6,'t_liu','$2a$10$zk3PDoycPaVFxeiwKLyfIOwxXJ2jB4tQTJnd0HA2qJvmZlvK4gidO','刘婉清','13800001006','软件工程系',1,0,'2026-09-01 09:25:00','2026-09-01 09:25:00'),(7,'t_zhao','$2a$10$zk3PDoycPaVFxeiwKLyfIOwxXJ2jB4tQTJnd0HA2qJvmZlvK4gidO','赵一鸣','13800001007','网络工程系',1,0,'2026-09-01 09:30:00','2026-09-01 09:30:00'),(8,'t_sun','$2a$10$zk3PDoycPaVFxeiwKLyfIOwxXJ2jB4tQTJnd0HA2qJvmZlvK4gidO','孙若曦','13800001008','软件工程系',1,0,'2026-09-01 09:35:00','2026-09-01 09:35:00'),(9,'t_wu','$2a$10$zk3PDoycPaVFxeiwKLyfIOwxXJ2jB4tQTJnd0HA2qJvmZlvK4gidO','吴承宇','13800001009','计算机科学系',1,0,'2026-09-01 09:40:00','2026-09-01 09:40:00'),(10,'t_zheng','$2a$10$zk3PDoycPaVFxeiwKLyfIOwxXJ2jB4tQTJnd0HA2qJvmZlvK4gidO','郑雅涵','13800001010','信息工程学院',1,0,'2026-09-01 09:45:00','2026-09-01 09:45:00'),(11,'t_he','$2a$10$zk3PDoycPaVFxeiwKLyfIOwxXJ2jB4tQTJnd0HA2qJvmZlvK4gidO','何俊杰','13800001011','网络工程系',0,3,'2026-09-01 09:50:00','2026-12-24 11:00:00'),(12,'t_gao','$2a$10$zk3PDoycPaVFxeiwKLyfIOwxXJ2jB4tQTJnd0HA2qJvmZlvK4gidO','高文博','13800001012','软件工程系',1,0,'2026-09-01 09:55:00','2026-09-01 09:55:00');
/*!40000 ALTER TABLE `sys_user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sys_user_role`
--

DROP TABLE IF EXISTS `sys_user_role`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sys_user_role` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` bigint NOT NULL COMMENT '用户，关联 sys_user.id',
  `role_id` bigint NOT NULL COMMENT '角色，关联 sys_role.id',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '授权时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_role` (`user_id`,`role_id`),
  KEY `idx_ur_role_id` (`role_id`),
  CONSTRAINT `fk_sys_user_role_role` FOREIGN KEY (`role_id`) REFERENCES `sys_role` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_sys_user_role_user` FOREIGN KEY (`user_id`) REFERENCES `sys_user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户角色关联表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sys_user_role`
--

LOCK TABLES `sys_user_role` WRITE;
/*!40000 ALTER TABLE `sys_user_role` DISABLE KEYS */;
INSERT INTO `sys_user_role` VALUES (1,1,1,'2026-09-01 09:00:30'),(2,2,2,'2026-09-01 09:05:30'),(3,3,2,'2026-09-01 09:10:30'),(4,4,2,'2026-09-01 09:15:30'),(5,5,3,'2026-09-01 09:20:30'),(6,6,3,'2026-09-01 09:25:30'),(7,7,3,'2026-09-01 09:30:30'),(8,8,3,'2026-09-01 09:35:30'),(9,9,3,'2026-09-01 09:40:30'),(10,10,3,'2026-09-01 09:45:30'),(11,11,3,'2026-09-01 09:50:30'),(12,12,3,'2026-09-01 09:55:30');
/*!40000 ALTER TABLE `sys_user_role` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-28 22:11:46
