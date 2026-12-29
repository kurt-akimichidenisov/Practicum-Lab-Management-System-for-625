# lab_management 备份与恢复记录

- 操作时间：2026-12-29 11:29（Asia/Shanghai）
- 操作内容：按 Issue #7 收紧 `sys_role.permission_scope`（menus 与 remark 同步调整）并重新执行 `sql/02-data.sql`；随后使用与上次相同的 mysqldump 参数覆盖备份 `lab_management`，删除该库并恢复验证。
- 备份文件：`<仓库目录>/sql/backup/lab_management_backup.sql`
- 备份文件大小：59070 字节（约 57.69 KB）

## 备份命令

```cmd
mysqldump --defaults-extra-file=<MySQL客户端配置文件> --protocol=tcp --default-character-set=utf8mb4 --single-transaction --databases lab_management --result-file=<仓库目录>/sql/backup/lab_management_backup.sql
```

退出码：0

## 恢复命令

```cmd
cmd /c "mysql --defaults-extra-file=<MySQL客户端配置文件> --protocol=tcp --default-character-set=utf8mb4 < <仓库目录>/sql/backup/lab_management_backup.sql"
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

## 角色权限核对

| 角色 | menus |
|---|---|
| SYS_ADMIN | `["dashboard","system"]` |
| LAB_ADMIN | `["dashboard","room","equipment","borrow","asset","consumable"]` |
| TEACHER | `["dashboard","room","equipment","borrow","consumable"]` |

三个角色的 `actions` 均只保留职责范围内的操作，`remark` 已同步修改；恢复后核对 3 条角色记录与脚本一致。

## 结论

备份文件包含 13 张表的建表语句与数据，恢复后 13 张表行数与备份前完全一致，三类角色 `permission_scope` 与 Issue #7 要求一致，备份与恢复验证通过。
