# 实训室综合管理系统前端

基于 Vite + React + TypeScript 的前端工程，使用 Tailwind CSS v4 与 shadcn/ui（neutral 亮色主题）。

## 开发

```bash
npm install
npm run dev
```

开发服务器地址：http://127.0.0.1:5173 ，`/api` 请求会代理到 http://127.0.0.1:8080 。

## 校验

```bash
npm run lint
npm run build
```

## 目录说明

- `src/components/ui/`：shadcn/ui 组件（button、input、label、card、table、select、badge、dropdown-menu、alert-dialog、sonner）
- `src/pages/`：登录页、实训室列表页、403 页及各模块占位页
- `src/lib/api.ts`：axios 请求封装（Authorization Bearer 令牌、统一错误提示、401 清除登录并跳转登录页）
