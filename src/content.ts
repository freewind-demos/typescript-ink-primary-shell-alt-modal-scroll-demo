import { type PanelId } from "./session.js";

// 面板元信息
export type PanelMeta = {
  // 面板 id
  id: PanelId;
  // 菜单显示名
  label: string;
  // modal 标题
  title: string;
};

// 三个可打开的面板
export const panels: PanelMeta[] = [
  { id: "chat", label: "对话记录", title: "对话记录 · alternate screen" },
  { id: "help", label: "帮助文档", title: "帮助文档 · alternate screen" },
  { id: "about", label: "关于本 Demo", title: "关于本 Demo · alternate screen" },
];

// 按 id 取元信息
export const getPanelMeta = (panelId: PanelId): PanelMeta => {
  const found = panels.find((panel) => panel.id === panelId);
  if (!found) {
    throw new Error(`unknown panel: ${panelId}`);
  }
  return found;
};

// 生成某面板的可滚动长文
export const buildPanelLines = (panelId: PanelId): string[] => {
  // 公共前言
  const intro =
    panelId === "chat"
      ? "下面是模拟的多轮对话。modal 在 alternate screen，滚轮与方向键都能滚。"
      : panelId === "help"
        ? "下面是帮助文档。primary shell 只占几行；长文阅读切到 alternate。"
        : "下面是关于本 Demo 的说明。关闭 modal 后终端会恢复 primary buffer。";

  // 正文段落
  const body = Array.from({ length: 80 }, (_, index) => {
    const lineNo = index + 1;
    if (panelId === "chat") {
      const speaker = index % 2 === 0 ? "你" : "助手";
      return `${lineNo}. ${speaker}: 这是第 ${lineNo} 条消息，用来演示屏内滚动与鼠标滚轮。`;
    }
    if (panelId === "help") {
      return `${lineNo}. 帮助条目 ${lineNo}：Esc 关闭 modal；↑↓/PgUp/PgDn/Home/End 或滚轮滚动。`;
    }
    return `${lineNo}. 说明段落 ${lineNo}：Ink 无运行时切 alternateScreen API，本 demo 用 unmount + remount。`;
  });

  // 合并为行数组
  return [intro, "", ...body, "", "—— 已到文末 ——"];
};
