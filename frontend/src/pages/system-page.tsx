import { useState } from 'react'
import {
  BookOpen,
  FileText,
  ShieldCheck,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { UserManagementPanel } from '@/components/user-management-panel'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

type SystemTab = 'users' | 'roles' | 'dicts' | 'logs'

const TABS: {
  key: SystemTab
  label: string
  icon: LucideIcon
  placeholder: string
}[] = [
  {
    key: 'users',
    label: '用户管理',
    icon: Users,
    placeholder: '管理用户账号与角色',
  },
  {
    key: 'roles',
    label: '角色权限',
    icon: ShieldCheck,
    placeholder: '角色权限配置将在下一步实现。',
  },
  {
    key: 'dicts',
    label: '数据字典',
    icon: BookOpen,
    placeholder: '数据字典维护将在下一步实现。',
  },
  {
    key: 'logs',
    label: '操作日志',
    icon: FileText,
    placeholder: '操作日志查询将在下一步实现。',
  },
]

export function SystemPage() {
  const [activeTab, setActiveTab] = useState<SystemTab>('users')
  const activeItem = TABS.find((tab) => tab.key === activeTab) ?? TABS[0]
  const ActiveIcon = activeItem.icon

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">系统设置</h1>
        <p className="mt-1 text-sm text-neutral-500">
          管理用户、角色权限、数据字典与操作日志
        </p>
      </div>

      <div
        role="tablist"
        aria-label="系统设置页面标签"
        className="inline-flex flex-wrap rounded-md border bg-neutral-100 p-1"
      >
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
              activeTab === tab.key
                ? 'bg-white text-neutral-900 shadow-sm'
                : 'text-neutral-500 hover:text-neutral-900',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'users' ? (
        <div role="tabpanel" aria-label="用户管理">
          <UserManagementPanel />
        </div>
      ) : (
        <div role="tabpanel" aria-label={activeItem.label}>
          <Card>
            <CardHeader className="items-center text-center">
              <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
                <ActiveIcon className="size-6" />
              </div>
              <CardTitle>{activeItem.label}</CardTitle>
              <CardDescription>{activeItem.placeholder}</CardDescription>
            </CardHeader>
            <CardContent />
          </Card>
        </div>
      )}
    </div>
  )
}
