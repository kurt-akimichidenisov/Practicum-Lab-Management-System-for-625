# 实训室综合管理系统 · Cult UI 可交互原型

这是一套额外的前端界面原型，风格参考 [Cult UI](https://www.cult-ui.com/)。它与 `docs/02-系统设计/prototypes/` 中的 React Bits 风格 draw.io 原型相互独立，也不占用根目录 `frontend/`。

本原型不接后端，示例数据全部放在前端。登录页只用于选择角色进入演示，不做真实鉴权，也不收集或保存密码。

## 运行

```bash
cd docs/02-系统设计/prototypes-cult-ui
npm install
npm run dev
```

浏览器打开终端提示的本地地址。页面使用 hash 路由，例如 `#/login`、`#/dashboard`。

生产构建：

```bash
npm run build
npm run preview
```

## 角色与页面

登录后可选择三种角色：

- 系统管理员：首页看板、系统设置
- 实训室管理员：首页看板、实训室、设备台账、设备借用、固定资产、耗材
- 任课教师：首页看板、实训室（只读）、设备台账（只读）、本人借用归还、耗材库存与个人领用

覆盖页面：P01 登录页、P02 首页数据看板、P03 实训室管理、P04 设备台账与状态变更、P05 设备借用与归还、P06 固定资产与盘点管理、P07 耗材台账与出入库、P08 系统设置。

## 各页使用的 Cult UI 组件

| 页面 | Cult UI 组件 |
| --- | --- |
| P01 登录页 | `texture-card`、`texture-button`、`texture-overlay`（点阵）、`bg-animated-fractal-dot-grid`（点阵背景） |
| P02 首页数据看板 | `rolling-number`、`analytics-chart`、`texture-card`、`halo-badge`、`halo-notification` |
| P03 实训室管理 | `halo-search`、`halo-tabs`、`halo-badge`、`halo-select`、`side-panel`、`halo-input`、`halo-field`、`halo-segmented`、`texture-button` |
| P04 设备台账与状态变更 | `halo-search`、`halo-badge`、`halo-select`、`side-panel`、`halo-segmented`、`halo-input`、`texture-button` |
| P05 设备借用与归还 | `halo-tabs`、`halo-search`、`halo-badge`、`halo-select`、`halo-input`、`texture-button` |
| P06 固定资产与盘点 | `direction-aware-tabs`、`halo-badge`、`halo-select`、`halo-segmented`、`halo-input`、`texture-button` |
| P07 耗材台账与出入库 | `halo-search`、`halo-badge`、`side-panel`、`halo-segmented`、`halo-select`、`halo-input`、`texture-button` |
| P08 系统设置 | `halo-tabs`、`halo-search`、`halo-badge`、`halo-switch`、`halo-select`、`halo-input`、`texture-button` |

全局反馈使用 `halo-toast`。表格、分页等 Cult UI 未提供的基础控件使用 shadcn/ui。

## 说明

- 配色为 Cult UI 亮色黑白灰主题，未使用科技蓝，也未做暗色主题。
- 借用是否超期按应还时间与原型当前时间实时判断。
- 页面只展示角色、账号和用户编号，不展示具体身份信息。
- 动效尊重 `prefers-reduced-motion`。
