import { render, type Instance as InkInstance } from "ink";
import { Modal } from "./src/Modal.js";
import { Shell } from "./src/Shell.js";
import { recordPanelOpen, type PanelId } from "./src/session.js";

// 当前 primary shell 实例
let shellInstance: InkInstance | null = null;

// 挂载 primary buffer shell
const mountShell = (): void => {
  shellInstance = render(
    <Shell
      onOpenPanel={(panelId) => {
        // 异步打开，不阻塞 ink 输入循环
        void openPanel(panelId);
      }}
    />,
  );
};

// 卸载 shell → 开 alternate modal → 关闭后重挂 shell
const openPanel = async (panelId: PanelId): Promise<void> => {
  // 记录会话
  recordPanelOpen(panelId);

  // 离开 primary：必须先 unmount 才能换 alternateScreen
  shellInstance?.unmount();
  shellInstance = null;

  // alternate screen 全屏 modal
  const modalInstance = render(<Modal panelId={panelId} />, { alternateScreen: true });
  await modalInstance.waitUntilExit();

  // modal 退出后终端已恢复 primary snapshot，重画 shell
  mountShell();
};

// 入口：从 primary shell 开始
mountShell();
