# lab_management 备份与恢复记录

- 操作时间：2026-12-28 22:11（Asia/Shanghai）
- 操作内容：修正 `sql/02-data.sql` 中 `password_hash` 末尾字符（`Q` → `O`）并重新执行，随后备份 `lab_management`、删除该库并恢复验证。
- 备份文件：`D:\CodingWorkspace\practicum\Practicum-Lab-Management-System-for-625\sql\backup\lab_management_backup.sql`
- 备份文件大小：59019 字节（约 57.64 KB）

## 备份命令

```cmd
mysqldump --defaults-extra-file=C:\Users\33544\MySQL\root.cnf --protocol=tcp --default-character-set=utf8mb4 --single-transaction --databases lab_management --result-file=D:\CodingWorkspace\practicum\Practicum-Lab-Management-System-for-625\sql\backup\lab_management_backup.sql
```

退出码：0

## 恢复命令

```cmd
cmd /c "mysql --defaults-extra-file=C:\Users\33544\MySQL\root.cnf --protocol=tcp --default-character-set=utf8mb4 < D:\CodingWorkspace\practicum\Practicum-Lab-Management-System-for-625\sql\backup\lab_management_backup.sql"
```

恢复前已执行：`DROP DATABASE lab_management;`（仅删除 `lab_management`，未操作其他库）

恢复退出码：0

## 备份前后行数对比

| 表名 | 备份前行数 | 恢复后行数 | 是否一致 |
|---|---:|---:|---|
| sys_user | 12 | 12 | 是 |
| sys_role | 3 | 3 | 是 |
| sys_user_role | 12 | 12 | 是 |
| sys_dict | 13 | 13 | 是 |
| sys_oper_log | 16 | 16 | 是 |
| lab_room | 12 | 12 | 是 |
| equipment | 28 | 28 | 是 |
| equipment_status_log | 35 | 35 | 是 |
| equipment_borrow | 22 | 22 | 是 |
| fixed_asset | 24 | 24 | 是 |
| asset_inventory | 24 | 24 | 是 |
| consumable | 22 | 22 | 是 |
| consumable_stock_record | 44 | 44 | 是 |

## 密码哈希核对

- 库内 `sys_user` 共 12 行，`password_hash` 末尾为字符 `O` 的用户：12 行；末尾为 `Q` 的用户：0 行。
- 12 行哈希均为 `$2a$10$zk3PDoycPaVFxeiwKLyfIOwxXJ2jB4tQTJnd0HA2qJvmZlvK4gidO`。

## 结论

备份文件包含 13 张表的建表语句与数据，恢复后 13 张表行数与备份前完全一致，`sys_user.password_hash` 末尾字符为 `O`，备份与恢复验证通过。
