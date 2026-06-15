import { Box, Text, type DOMElement } from "ink";
import { type FC, memo, useMemo } from "react";
import { clampOffset } from "./scroll.js";

// 滚动区 props
export type ScrollPaneProps = {
  // 全量行
  lines: readonly string[];
  // 可见高度（不含 border）
  viewportHeight: number;
  // 当前 offset
  scrollOffset: number;
  // 供鼠标 hit test
  viewportRef?: React.RefObject<DOMElement | null>;
};

// 单行
const LineText: FC<{ text: string }> = memo(({ text }) => {
  return <Text>{text}</Text>;
});

// 固定高滚动视口：只 mount 可见窗口
export const ScrollPane: FC<ScrollPaneProps> = ({
  lines,
  viewportHeight,
  scrollOffset,
  viewportRef,
}) => {
  // 总行数
  const lineCount = lines.length;
  // 合法 offset
  const clampedOffset = clampOffset(scrollOffset, lineCount, viewportHeight);
  // border 上下各占 1 行
  const frameHeight = viewportHeight + 2;

  // 可见切片
  const visibleLines = useMemo(() => {
    return lines.slice(clampedOffset, clampedOffset + viewportHeight);
  }, [clampedOffset, lines, viewportHeight]);

  return (
    <Box flexDirection="column" flexGrow={1} height={frameHeight}>
      <Box
        ref={viewportRef}
        flexDirection="column"
        height={viewportHeight}
        borderStyle="round"
        borderColor="cyan"
        overflow="hidden"
        paddingX={1}
        flexGrow={1}
      >
        {visibleLines.map((line, index) => (
          <LineText key={clampedOffset + index} text={line} />
        ))}
      </Box>
    </Box>
  );
};
