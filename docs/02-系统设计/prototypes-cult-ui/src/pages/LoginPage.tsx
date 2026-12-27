import { useNavigate } from "react-router-dom"
import { useReducedMotion } from "motion/react"

import { FractalDotGrid } from "@/components/ui/bg-animated-fractal-dot-grid"
import { TextureOverlay } from "@/components/ui/texture-overlay"
import {
  TextureCardContent,
  TextureCardDescription,
  TextureCardFooter,
  TextureCardHeader,
  TextureCardStyled,
  TextureCardTitle,
  TextureSeparator,
} from "@/components/ui/texture-card"
import { TextureButton } from "@/components/ui/texture-button"
import { ROLE_LABEL, useStore } from "@/store"
import type { RoleCode } from "@/data/types"

const ROLES: Array<{ role: RoleCode; desc: string }> = [
  { role: "SYS_ADMIN", desc: "用户与角色管理、字典与操作日志" },
  { role: "LAB_ADMIN", desc: "实训室、设备、资产、耗材" },
  { role: "TEACHER", desc: "信息查询、个人借用与领用" },
]

export function LoginPage() {
  const { loginAs } = useStore()
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()

  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden bg-background px-4 py-10">
      <div className="absolute inset-0" aria-hidden>
        <FractalDotGrid
          dotSize={3}
          dotSpacing={22}
          dotOpacity={0.28}
          waveIntensity={reduceMotion ? 0 : 18}
          waveRadius={180}
          dotColor="rgba(30, 30, 30, 1)"
          glowColor="rgba(30, 30, 30, 1)"
          enableNoise={false}
          enableMouseGlow={!reduceMotion}
          initialPerformance="medium"
        />
        <TextureOverlay texture="dots" opacity={0.12} />
      </div>
      <div className="relative z-10 w-full max-w-lg">
        <TextureCardStyled>
          <TextureCardHeader className="flex flex-col items-center gap-2 px-6 pt-8 text-center">
            <div className="grid size-12 place-items-center rounded-full bg-foreground text-background" aria-hidden>
              <span className="grid grid-cols-3 gap-0.5">
                {Array.from({ length: 9 }).map((_, i) => (
                  <span key={i} className="size-1 rounded-full bg-background" />
                ))}
              </span>
            </div>
            <TextureCardTitle className="pl-0 text-2xl">欢迎登录</TextureCardTitle>
            <TextureCardDescription className="pl-0">
              实训室综合管理系统 · 25 本科计科 1 班 · 625 小组
            </TextureCardDescription>
          </TextureCardHeader>
          <TextureSeparator />
          <TextureCardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              这是界面原型演示。请选择一种角色进入系统，无需账号密码，也不会收集或保存任何口令。
            </p>
            <fieldset className="grid gap-3">
              <legend className="mb-1 text-sm font-medium">选择角色进入</legend>
              {ROLES.map((item) => (
                <TextureButton
                  key={item.role}
                  type="button"
                  variant={item.role === "LAB_ADMIN" ? "primary" : "secondary"}
                  className="w-full [&>div]:w-full"
                  onClick={() => {
                    loginAs(item.role)
                    navigate("/dashboard")
                  }}
                >
                  <span className="flex w-full flex-col items-start px-1 py-1 text-left">
                    <span className="font-medium">{ROLE_LABEL[item.role]}</span>
                    <span className="text-xs opacity-80">{item.desc}</span>
                  </span>
                </TextureButton>
              ))}
            </fieldset>
          </TextureCardContent>
          <TextureSeparator />
          <TextureCardFooter className="justify-center text-xs text-muted-foreground">
            © 2026 25 本科计科 1 班 · 625 小组 · 软件开发综合实训
          </TextureCardFooter>
        </TextureCardStyled>
      </div>
    </div>
  )
}
