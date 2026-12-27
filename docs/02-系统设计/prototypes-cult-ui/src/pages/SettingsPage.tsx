import { useState } from "react"

import { Modal } from "@/components/Modal"
import { NativeSelect } from "@/components/NativeSelect"
import { StatusBadge } from "@/components/StatusBadge"
import { HaloField, HaloFieldContent, HaloFieldLabel } from "@/components/ui/halo-field"
import { HaloInput } from "@/components/ui/halo-input"
import { HaloSearchInput } from "@/components/ui/halo-search"
import {
  HaloSelect,
  HaloSelectContent,
  HaloSelectItem,
  HaloSelectTrigger,
  HaloSelectValue,
} from "@/components/ui/halo-select"
import { HaloSwitch } from "@/components/ui/halo-switch"
import { HaloTabs, HaloTabsContent, HaloTabsIndicator, HaloTabsList, HaloTabsTrigger } from "@/components/ui/halo-tabs"
import { showPolishedToast } from "@/components/ui/halo-toast"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { TextureButton } from "@/components/ui/texture-button"
import type { RoleCode, UserAccount } from "@/data/types"
import { ROLE_LABEL, useStore } from "@/store"

export function SettingsPage() {
  const { users, roles, dicts, logs, saveUser, toggleUser, saveDict, saveRolePermissions } = useStore()
  const [role, setRole] = useState("全部角色")
  const [keyword, setKeyword] = useState("")
  const [editing, setEditing] = useState<(Omit<UserAccount, "id"> & { id?: number }) | null>(null)
  const [dictDraft, setDictDraft] = useState({ dict_type: "equipment_category", dict_code: "", dict_name: "", sort_order: 10, status: 1 as 0 | 1, remark: "" })
  const [dictOpen, setDictOpen] = useState(false)

  const filtered = users.filter((u) => {
    if (role !== "全部角色" && ROLE_LABEL[u.role] !== role) return false
    if (keyword && !`${u.username}${u.real_name}`.includes(keyword)) return false
    return true
  })

  return (
    <div className="space-y-5">
      <div>
        <h1 id="main-heading" tabIndex={-1} className="text-2xl font-semibold">系统设置</h1>
        <p className="mt-1 text-sm text-muted-foreground">用户与角色管理、数据字典维护与操作日志查询。用户账号仅支持停用 / 启用，不做物理删除。</p>
      </div>
      <HaloTabs defaultValue="users">
        <HaloTabsList variant="pill">
          <HaloTabsTrigger value="users">用户管理</HaloTabsTrigger>
          <HaloTabsTrigger value="roles">角色与权限</HaloTabsTrigger>
          <HaloTabsTrigger value="dicts">数据字典</HaloTabsTrigger>
          <HaloTabsTrigger value="logs">操作日志</HaloTabsTrigger>
          <HaloTabsIndicator variant="pill" />
        </HaloTabsList>

        <HaloTabsContent value="users" className="space-y-4">
          <search>
            <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => e.preventDefault()}>
              <div className="grid gap-1">
                <label className="text-sm" htmlFor="user-role">角色</label>
                <HaloSelect value={role} onValueChange={(v) => setRole(String(v))}>
                  <HaloSelectTrigger id="user-role"><HaloSelectValue>{role}</HaloSelectValue></HaloSelectTrigger>
                  <HaloSelectContent>
                    {["全部角色", "系统管理员", "实训室管理员", "任课教师"].map((item, index) => (
                      <HaloSelectItem key={item} value={item} index={index}>{item}</HaloSelectItem>
                    ))}
                  </HaloSelectContent>
                </HaloSelect>
              </div>
              <div className="min-w-52 flex-1">
                <label className="mb-1 block text-sm" htmlFor="user-q">关键词</label>
                <HaloSearchInput id="user-q" value={keyword} placeholder="账号 / 姓名" onChange={(e) => setKeyword(e.target.value)} onClear={() => setKeyword("")} />
              </div>
              <TextureButton type="button" size="sm" onClick={() => setEditing({ username: "", real_name: "", phone: "", department: "", status: 1, role: "TEACHER" })}>新增用户</TextureButton>
            </form>
          </search>
          <div className="table-region rounded-xl border bg-card" tabIndex={0} role="region" aria-label="用户列表">
            <Table>
              <caption className="sr-only">用户管理</caption>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">登录账号</TableHead>
                  <TableHead scope="col">姓名</TableHead>
                  <TableHead scope="col">所属部门</TableHead>
                  <TableHead scope="col">角色</TableHead>
                  <TableHead scope="col">账号状态</TableHead>
                  <TableHead scope="col">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>{user.username}</TableCell>
                    <TableCell>{user.real_name}</TableCell>
                    <TableCell>{user.department}</TableCell>
                    <TableCell>{ROLE_LABEL[user.role]}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <HaloSwitch
                          checked={user.status === 1}
                          onCheckedChange={() => {
                            const err = toggleUser(user.id)
                            if (err) showPolishedToast({ title: "无法切换", description: err, rimVariant: "destructive" })
                          }}
                          aria-label={`${user.real_name}账号${user.status === 1 ? "启用" : "停用"}`}
                        />
                        <StatusBadge label={user.status === 1 ? "启用" : "停用账号"} />
                      </div>
                    </TableCell>
                    <TableCell>
                      <button type="button" className="text-sm underline" onClick={() => setEditing(user)}>编辑</button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </HaloTabsContent>

        <HaloTabsContent value="roles" className="grid gap-4 md:grid-cols-3">
          {roles.map((item) => (
            <div key={item.id} className="rounded-xl border bg-card p-4">
              <p className="font-medium">{item.role_name}</p>
              <p className="text-xs text-muted-foreground">{item.role_code}</p>
              <p className="mt-2 text-sm">{item.remark}</p>
              <ul className="mt-3 space-y-1 text-sm">
                {item.permission_scope.map((code) => <li key={code}>{code}</li>)}
              </ul>
              <TextureButton className="mt-3" type="button" size="sm" variant="secondary" onClick={() => {
                saveRolePermissions(item.id, item.permission_scope)
                showPolishedToast({ title: "权限已保存", description: item.role_name })
              }}>保存权限</TextureButton>
            </div>
          ))}
        </HaloTabsContent>

        <HaloTabsContent value="dicts" className="space-y-4">
          <TextureButton type="button" size="sm" onClick={() => setDictOpen(true)}>新增字典项</TextureButton>
          <div className="table-region rounded-xl border bg-card" tabIndex={0} role="region" aria-label="数据字典">
            <Table>
              <caption className="sr-only">数据字典</caption>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">类型</TableHead>
                  <TableHead scope="col">编码</TableHead>
                  <TableHead scope="col">名称</TableHead>
                  <TableHead scope="col">状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dicts.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.dict_type}</TableCell>
                    <TableCell>{item.dict_code}</TableCell>
                    <TableCell>{item.dict_name}</TableCell>
                    <TableCell><StatusBadge label={item.status === 1 ? "启用" : "停用账号"} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </HaloTabsContent>

        <HaloTabsContent value="logs">
          <div className="table-region rounded-xl border bg-card" tabIndex={0} role="region" aria-label="操作日志">
            <Table>
              <caption className="sr-only">操作日志</caption>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">时间</TableHead>
                  <TableHead scope="col">操作人</TableHead>
                  <TableHead scope="col">模块</TableHead>
                  <TableHead scope="col">类型</TableHead>
                  <TableHead scope="col">内容</TableHead>
                  <TableHead scope="col">结果</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>{log.oper_time}</TableCell>
                    <TableCell>{log.operator_name}</TableCell>
                    <TableCell>{log.module_name}</TableCell>
                    <TableCell>{log.oper_type}</TableCell>
                    <TableCell>{log.oper_content}</TableCell>
                    <TableCell><StatusBadge label={log.oper_result} alert={log.oper_result === "失败"} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </HaloTabsContent>
      </HaloTabs>

      <Modal open={Boolean(editing)} title={editing?.id ? "编辑用户" : "新增用户"} onClose={() => setEditing(null)} footer={
        <>
          <TextureButton type="button" variant="secondary" onClick={() => setEditing(null)}>取消</TextureButton>
          <TextureButton type="submit" form="user-form">保存</TextureButton>
        </>
      }>
        {editing ? (
          <form id="user-form" className="grid gap-3" onSubmit={(e) => {
            e.preventDefault()
            const err = saveUser(editing)
            if (err) showPolishedToast({ title: "保存失败", description: err, rimVariant: "destructive" })
            else { setEditing(null); showPolishedToast({ title: "用户已保存" }) }
          }}>
            <p className="text-xs text-muted-foreground">原型不收集、不保存密码。</p>
            <HaloField>
              <HaloFieldLabel htmlFor="username">登录账号 *</HaloFieldLabel>
              <HaloFieldContent><HaloInput id="username" required value={editing.username} onChange={(e) => setEditing({ ...editing, username: e.target.value })} /></HaloFieldContent>
            </HaloField>
            <HaloField>
              <HaloFieldLabel htmlFor="real_name">姓名 *</HaloFieldLabel>
              <HaloFieldContent><HaloInput id="real_name" required value={editing.real_name} onChange={(e) => setEditing({ ...editing, real_name: e.target.value })} /></HaloFieldContent>
            </HaloField>
            <HaloField>
              <HaloFieldLabel htmlFor="department">所属部门</HaloFieldLabel>
              <HaloFieldContent><HaloInput id="department" value={editing.department} onChange={(e) => setEditing({ ...editing, department: e.target.value })} /></HaloFieldContent>
            </HaloField>
            <HaloField>
              <HaloFieldLabel htmlFor="user-role-edit">角色</HaloFieldLabel>
              <HaloFieldContent>
                <NativeSelect id="user-role-edit" value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value as RoleCode })}>
                  <option value="SYS_ADMIN">系统管理员</option>
                  <option value="LAB_ADMIN">实训室管理员</option>
                  <option value="TEACHER">任课教师</option>
                </NativeSelect>
              </HaloFieldContent>
            </HaloField>
          </form>
        ) : null}
      </Modal>

      <Modal open={dictOpen} title="新增字典项" onClose={() => setDictOpen(false)} footer={
        <>
          <TextureButton type="button" variant="secondary" onClick={() => setDictOpen(false)}>取消</TextureButton>
          <TextureButton type="submit" form="dict-form">保存</TextureButton>
        </>
      }>
        <form id="dict-form" className="grid gap-3" onSubmit={(e) => {
          e.preventDefault()
          const err = saveDict(dictDraft)
          if (err) showPolishedToast({ title: "保存失败", description: err, rimVariant: "destructive" })
          else { setDictOpen(false); showPolishedToast({ title: "字典项已保存" }) }
        }}>
          <HaloField>
            <HaloFieldLabel htmlFor="dict_type">字典类型 *</HaloFieldLabel>
            <HaloFieldContent><HaloInput id="dict_type" required value={dictDraft.dict_type} onChange={(e) => setDictDraft({ ...dictDraft, dict_type: e.target.value })} /></HaloFieldContent>
          </HaloField>
          <HaloField>
            <HaloFieldLabel htmlFor="dict_code">字典编码 *</HaloFieldLabel>
            <HaloFieldContent><HaloInput id="dict_code" required value={dictDraft.dict_code} onChange={(e) => setDictDraft({ ...dictDraft, dict_code: e.target.value })} /></HaloFieldContent>
          </HaloField>
          <HaloField>
            <HaloFieldLabel htmlFor="dict_name">显示名称 *</HaloFieldLabel>
            <HaloFieldContent><HaloInput id="dict_name" required value={dictDraft.dict_name} onChange={(e) => setDictDraft({ ...dictDraft, dict_name: e.target.value })} /></HaloFieldContent>
          </HaloField>
        </form>
      </Modal>
    </div>
  )
}
