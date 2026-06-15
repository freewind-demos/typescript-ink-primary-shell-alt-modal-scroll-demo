import { Box, Text, useApp, useInput } from "ink";
import { type FC, useState } from "react";
import { panels } from "./content.js";
import { getSession } from "./session.js";
import { type PanelId } from "./session.js";

// shell 入参
export type ShellProps = {
  // 用户选中面板
  onOpenPanel: (panelId: PanelId) => void;
};

// primary buffer 主界面：只占几行，不抢整屏
export const Shell: FC<ShellProps> = ({ onOpenPanel }) => {
  // 当前高亮菜单项
  const [selectedIndex, setSelectedIndex] = useState(0);
  // 读取跨 remount 会话
  const session = getSession();
  // 退出整个 CLI
  const { exit } = useApp();

  // 键盘导航
  useInput((input, key) => {
    // q 退出
    if (input === "q") {
      exit();
      return;
    }

    // 上一条
    if (key.upArrow) {
      setSelectedIndex((index) => Math.max(0, index - 1));
      return;
    }

    // 下一条
    if (key.downArrow) {
      setSelectedIndex((index) => Math.min(panels.length - 1, index + 1));
      return;
    }

    // Enter 打开对应面板
    if (key.return) {
      const panel = panels[selectedIndex];
      if (panel) {
        onOpenPanel(panel.id);
      }
    }
  });

  return (
    <Box flexDirection="column">
      <Text bold color="green">
        Freewind Shell · primary buffer
      </Text>
      <Text dimColor>↑↓ 选择 · Enter 打开面板（切 alternate screen）· q 退出</Text>
      <Text> </Text>
      {panels.map((panel, index) => {
        const active = index === selectedIndex;
        return (
          <Text key={panel.id} color={active ? "cyan" : undefined} bold={active}>
            {active ? "› " : "  "}
            {panel.label}
          </Text>
        );
      })}
      <Text> </Text>
      <Text dimColor>
        累计打开 {session.openCount} 次
        {session.lastPanel ? ` · 上次: ${session.lastPanel}` : ""}
      </Text>
      <Text dimColor>下面是你终端里原有的 scrollback，本 shell 不会清屏占满。</Text>
    </Box>
  );
};
