import { Boxes } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

interface PlaceholderPageProps {
  title: string
}

export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-neutral-500">{title}页面</p>
      </div>
      <Card>
        <CardHeader className="items-center text-center">
          <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
            <Boxes className="size-6" />
          </div>
          <CardTitle>功能开发中</CardTitle>
          <CardDescription>该模块正在建设中，敬请期待。</CardDescription>
        </CardHeader>
        <CardContent />
      </Card>
    </div>
  )
}
