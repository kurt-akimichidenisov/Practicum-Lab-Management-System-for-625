import { useNavigate } from 'react-router'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { getFirstAccessiblePath } from '@/lib/menus'
import { Button } from '@/components/ui/button'

export function ForbiddenPage() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const goHome = () => {
    navigate(user ? getFirstAccessiblePath(user.menus) : '/login', { replace: true })
  }

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <ShieldAlert className="mb-4 size-12 text-neutral-400" />
      <p className="text-5xl font-bold tracking-tight text-neutral-900">403</p>
      <h1 className="mt-3 text-lg font-semibold">无权限访问</h1>
      <p className="mt-1 max-w-sm text-sm text-neutral-500">
        当前账号没有访问该页面的权限，请联系系统管理员或返回首页。
      </p>
      <Button className="mt-6" onClick={goHome}>
        返回首页
      </Button>
    </div>
  )
}
