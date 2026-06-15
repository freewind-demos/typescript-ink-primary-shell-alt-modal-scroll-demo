// 面板 id
export type PanelId = "chat" | "help" | "about";

// 跨 remount 保留的会话状态
export type SessionState = {
  // 累计打开 modal 次数
  openCount: number;
  // 最近一次打开的面板
  lastPanel: PanelId | null;
};

// 模块级会话，shell ↔ modal 切换时不丢
let session: SessionState = {
  openCount: 0,
  lastPanel: null,
};

// 读取当前会话
export const getSession = (): SessionState => session;

// 记录一次 modal 打开
export const recordPanelOpen = (panelId: PanelId): void => {
  session = {
    openCount: session.openCount + 1,
    lastPanel: panelId,
  };
};
