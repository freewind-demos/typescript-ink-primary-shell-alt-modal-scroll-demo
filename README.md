# typescript-ink-primary-shell-alt-modal-scroll-demo

## 简介

演示 **primary buffer 常驻 shell + alternate screen 弹窗** 的组合：

- 主界面只占几行，不抢整屏，也不清掉终端 scrollback
- 用方向键选菜单，Enter 打开面板
- 面板在 **alternate screen** 全屏展示，支持 **鼠标滚轮** 与键盘滚动长文
- Esc 关闭面板后，终端恢复 primary buffer，再 remount shell
- 打开面板前会 `clear()` 擦掉当前 shell 动态帧，避免返回后 UI 重复

## 快速开始

### 环境要求

- Node.js >= 22
- pnpm >= 10
- 支持 SGR mouse 的终端（iTerm2 / WezTerm / Kitty / Windows Terminal）

### 运行

```bash
pnpm install
pnpm start
```

类型检查：

```bash
pnpm typecheck
```

## 注意事项

- Ink 的 `alternateScreen` 只能在 `render()` 时指定，**不能**在同一实例里动态切换
- 本 demo 用 `unmount()` → `render(..., { alternateScreen: true })` → 再 `render(<Shell />)` 实现
- 滚轮不是 Ink 内置能力，需开启 `?1000h` + `?1006h` 并解析 SGR button `64`/`65`
- alternate screen 没有终端 scrollback，长文必须用 Ink 内嵌 `ScrollPane` 滚动
- 从 alternate 返回后会 **remount primary shell**（新建 Ink 实例、重画底部几行菜单 UI）

## 从 alternate 返回后 remount

Esc 关闭 modal 后会 `mountShell()`，等价于新建 Ink 实例、把 primary shell 再画一遍。

| 内容 | 会不会被清 |
| --- | --- |
| 程序启动**之前**终端里原有的 scrollback | 否 |
| 打开面板前 `clear()` 擦掉的那几行 shell UI | 是（仅底部 live 帧） |
| alternate 期间 modal 里的内容 | 是（alternate 画布随 Esc 丢弃） |

流程：`clear()` → `unmount()` → alternate modal → Esc 恢复 primary 快照 → `mountShell()` 重画 shell。

本 demo 的 shell 只有菜单、计数等约十行动态 UI，remount 成本低；长文在 alternate modal 的 `ScrollPane` 里切片渲染，Esc 后不进入 primary scrollback。

## 教程

### 1. 为什么分两个 buffer

**primary buffer** 是你平时 shell 的历史输出区，程序可以在底部追加几行 UI，上面的 scrollback 还在。

**alternate screen** 是独立画布（vim / less 同款）。进入时终端会保存当前 primary 画面；退出时原样恢复。适合 modal、对话、长文阅读，鼠标坐标也更稳定。

### 2. 整体流程

```
mountShell()          → render(<Shell />) 无 alternateScreen
用户 Enter            → shell.clear() + shell.unmount()
openPanel()           → render(<Modal />, { alternateScreen: true })
用户 Esc              → modal waitUntilExit 结束，Ink 写 exitAlternativeScreen
回到 mountShell()     → primary 恢复 + shell 重绘（新 Ink 实例）
```

跨切换的状态（打开次数、上次面板）放在 `src/session.ts` 模块变量里，remount 不丢。

### 3. 关键代码

**入口编排**（`index.tsx`）：

```tsx
shellInstance?.clear();
shellInstance?.unmount();
const modalInstance = render(<Modal panelId={panelId} />, { alternateScreen: true });
await modalInstance.waitUntilExit();
mountShell();
```

**primary shell**（`src/Shell.tsx`）：`useInput` 处理 ↑↓ / Enter / q，只占少量行高。

**alternate modal**（`src/Modal.tsx`）：

- `useWindowSize()` 算滚动区高度
- `ScrollPane` 只渲染可见行切片
- `useEffect` 开关鼠标上报；`handleWheelScroll` 处理滚轮

**滚动数学**（`src/scroll.ts`）：`clampOffset` / `scrollByKey` / `scrollByWheel` + SGR 解析。

### 4. 操作说明

**shell**

- ↑↓：选菜单
- Enter：打开面板
- q：退出 demo

**modal**

- Esc：关闭并回 shell
- 滚轮 / ↑↓ / PgUp / PgDn / Home / End：滚动长文
