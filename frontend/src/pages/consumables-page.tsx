import { useState } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { cn } from '@/lib/utils'
import { ConsumableLedgerPanel } from '@/components/consumable-ledger-panel'
import { ConsumableMonthlyStatsPanel } from '@/components/consumable-monthly-stats-panel'
import { ConsumableStockRecordsPanel } from '@/components/consumable-stock-records-panel'

type ConsumableTab = 'ledger' | 'records' | 'stats' | 'mine'

const ADMIN_TABS: { key: ConsumableTab; label: string }[] = [
  { key: 'ledger', label: '耗材台账' },
  { key: 'records', label: '出入库记录' },
  { key: 'stats', label: '按月统计' },
]

const TEACHER_TABS: { key: ConsumableTab; label: string }[] = [
  { key: 'ledger', label: '耗材台账' },
  { key: 'mine', label: '我的领用' },
]

export function ConsumablesPage() {
  const { user } = useAuth()
  const isLabAdmin = user?.roles.includes('LAB_ADMIN') ?? false
  const tabs = isLabAdmin ? ADMIN_TABS : TEACHER_TABS
  const [activeTab, setActiveTab] = useState<ConsumableTab>('ledger')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">耗材管理</h1>
        <p className="mt-1 text-sm text-neutral-500">
          管理耗材台账、库存预警、入库出库与按月统计
        </p>
      </div>

      <div
        role="tablist"
        aria-label="耗材管理页面标签"
        className="inline-flex rounded-md border bg-neutral-100 p-1"
      >
        {tabs.map((tab) => (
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

      {activeTab === 'ledger' ? (
        <ConsumableLedgerPanel readOnly={!isLabAdmin} />
      ) : null}
      {activeTab === 'records' && isLabAdmin ? (
        <ConsumableStockRecordsPanel mode="all" />
      ) : null}
      {activeTab === 'stats' && isLabAdmin ? (
        <ConsumableMonthlyStatsPanel />
      ) : null}
      {activeTab === 'mine' && !isLabAdmin ? (
        <ConsumableStockRecordsPanel mode="mine" />
      ) : null}
    </div>
  )
}
