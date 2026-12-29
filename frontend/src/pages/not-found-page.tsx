import { Link } from 'react-router'
import { SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <SearchX className="mb-4 size-12 text-neutral-400" />
      <p className="text-5xl font-bold tracking-tight text-neutral-900">404</p>
      <h1 className="mt-3 text-lg font-semibold">页面不存在</h1>
      <p className="mt-1 text-sm text-neutral-500">访问的页面不存在或已被移除。</p>
      <Button asChild className="mt-6">
        <Link to="/">返回首页</Link>
      </Button>
    </div>
  )
}
