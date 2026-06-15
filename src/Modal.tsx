import { Box, Text, useApp, useInput, useStdout, useWindowSize, type DOMElement } from "ink";
import { type FC, useEffect, useMemo, useRef, useState } from "react";
import { buildPanelLines, getPanelMeta } from "./content.js";
import { type PanelId } from "./session.js";
import { ScrollPane } from "./ScrollPane.js";
import {
  disableMouseSequence,
  enableMouseSequence,
  handleWheelScroll,
  scrollByKey,
  type WheelScrollTarget,
} from "./scroll.js";

// modal 入参
export type ModalProps = {
  // 要展示的面板
  panelId: PanelId;
};

// alternate screen 全屏 modal：长文 + 键盘/滚轮滚动
export const Modal: FC<ModalProps> = ({ panelId }) => {
  // 面板元信息与正文
  const meta = getPanelMeta(panelId);
  const lines = useMemo(() => buildPanelLines(panelId), [panelId]);
  // 终端尺寸
  const { rows } = useWindowSize();
  // stdout 写鼠标控制序列
  const { stdout } = useStdout();
  // 退出 modal（回到 primary shell 由 index 负责 remount）
  const { exit } = useApp();
  // 滚动 offset
  const [offset, setOffset] = useState(0);
  // 内容区 ref，供滚轮 hit test
  const viewportRef = useRef<DOMElement>(null);
  // 滚轮目标 ref，避免 useInput 闭包陈旧
  const wheelTargetRef = useRef<WheelScrollTarget | null>(null);

  // 预留标题、状态行、底栏，其余给滚动区
  const viewportHeight = Math.max(8, rows - 6);
  const lineCount = lines.length;

  // 同步滚轮目标
  wheelTargetRef.current = {
    viewportRef,
    lineCount,
    viewportHeight,
    offset,
    onOffsetChange: setOffset,
  };

  // 进入 modal 时开鼠标上报，离开关闭
  useEffect(() => {
    stdout.write(enableMouseSequence);
    return () => {
      stdout.write(disableMouseSequence);
    };
  }, [stdout]);

  // 键盘 + 滚轮
  useInput((input, key) => {
    // Esc 关闭 modal
    if (key.escape) {
      exit();
      return;
    }

    // 先尝试滚轮
    const target = wheelTargetRef.current;
    if (target) {
      handleWheelScroll(input, target);
    }

    // 方向键 / 翻页 / Home / End
    const next = scrollByKey(offset, lineCount, viewportHeight, {
      upArrow: key.upArrow,
      downArrow: key.downArrow,
      pageUp: key.pageUp,
      pageDown: key.pageDown,
      home: key.home,
      end: key.end,
    });
    if (next !== offset) {
      setOffset(next);
    }
  });

  return (
    <Box flexDirection="column" height={rows} paddingX={1}>
      <Text bold color="magenta">
        {meta.title}
      </Text>
      <Text dimColor>alternate screen · Esc 关闭 · 滚轮/↑↓/PgUp/PgDn 滚动</Text>
      <ScrollPane
        lines={lines}
        viewportHeight={viewportHeight}
        scrollOffset={offset}
        viewportRef={viewportRef}
      />
      <Text dimColor>
        offset {offset} / {Math.max(0, lineCount - viewportHeight)} · {lineCount} 行
      </Text>
    </Box>
  );
};
