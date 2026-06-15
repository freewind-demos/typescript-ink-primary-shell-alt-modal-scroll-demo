import { type DOMElement } from "ink";

// 滚动偏移边界
export const clampOffset = (
  offset: number,
  lineCount: number,
  viewportHeight: number,
): number => {
  // 最大可滚 offset
  const maxOffset = Math.max(0, lineCount - viewportHeight);
  // 夹在 0..maxOffset
  return Math.min(Math.max(0, offset), maxOffset);
};

// 键盘滚动输入
export type ScrollKeyInput = {
  upArrow?: boolean;
  downArrow?: boolean;
  pageUp?: boolean;
  pageDown?: boolean;
  home?: boolean;
  end?: boolean;
};

// 根据按键计算新 offset
export const scrollByKey = (
  offset: number,
  lineCount: number,
  viewportHeight: number,
  key: ScrollKeyInput,
): number => {
  // 最大 offset
  const maxOffset = Math.max(0, lineCount - viewportHeight);

  if (key.upArrow) {
    return Math.max(0, offset - 1);
  }
  if (key.downArrow) {
    return Math.min(maxOffset, offset + 1);
  }
  if (key.pageUp) {
    return Math.max(0, offset - viewportHeight);
  }
  if (key.pageDown) {
    return Math.min(maxOffset, offset + viewportHeight);
  }
  if (key.home) {
    return 0;
  }
  if (key.end) {
    return maxOffset;
  }
  return offset;
};

// 滚轮方向
export type WheelDirection = "up" | "down";

// 滚轮滚动
export const scrollByWheel = (
  offset: number,
  lineCount: number,
  viewportHeight: number,
  direction: WheelDirection,
  linesPerTick = 3,
): number => {
  if (direction === "up") {
    return Math.max(0, offset - linesPerTick);
  }
  const maxOffset = Math.max(0, lineCount - viewportHeight);
  return Math.min(maxOffset, offset + linesPerTick);
};

// 布局矩形
export type Bounds = {
  left: number;
  top: number;
  width: number;
  height: number;
};

// 鼠标事件
export type MouseEventInfo = {
  button: number;
  column: number;
  row: number;
  kind: "press" | "release";
};

// 启用 SGR 鼠标上报
export const enableMouseSequence = "\u001B[?1000h\u001B[?1006h";
// 关闭 SGR 鼠标上报
export const disableMouseSequence = "\u001B[?1000l\u001B[?1006l";

// 解析 SGR 鼠标序列（ESC 前缀可选：Ink useInput 会剥掉未识别 CSI 的 \u001B）
export const parseMouseEvents = (chunk: string): MouseEventInfo[] => {
  return [...chunk.matchAll(/(?:\u001B)?\[<(\d+);(\d+);(\d+)([mM])/g)].map((match) => ({
    button: Number(match[1]),
    column: Number(match[2]),
    row: Number(match[3]),
    kind: match[4] === "M" ? "press" : "release",
  }));
};

// 点是否在矩形内
export const isInside = (column: number, row: number, bounds: Bounds): boolean => {
  const left = bounds.left + 1;
  const right = bounds.left + bounds.width;
  const top = bounds.top + 1;
  const bottom = bounds.top + bounds.height;
  return column >= left && column <= right && row >= top && row <= bottom;
};

// 取 ink 节点相对 ink-root 的绝对布局
export const getAbsoluteBounds = (element: DOMElement | null | undefined): Bounds | undefined => {
  if (!element) {
    return undefined;
  }

  const layout = element.yogaNode?.getComputedLayout();
  if (!layout) {
    return undefined;
  }

  let left = layout.left;
  let top = layout.top;
  let parentNode = element.parentNode;

  while (parentNode && parentNode.nodeName !== "ink-root") {
    const parentLayout = parentNode.yogaNode?.getComputedLayout();
    if (parentLayout) {
      left += parentLayout.left;
      top += parentLayout.top;
    }
    parentNode = parentNode.parentNode;
  }

  return {
    left,
    top,
    width: layout.width,
    height: layout.height,
  };
};

// 滚轮目标
export type WheelScrollTarget = {
  viewportRef: { current: DOMElement | null };
  lineCount: number;
  viewportHeight: number;
  offset: number;
  onOffsetChange: (offset: number) => void;
};

// 处理滚轮事件（button 64/65）
export const handleWheelScroll = (input: string, target: WheelScrollTarget): void => {
  const events = parseMouseEvents(input);
  if (events.length === 0) {
    return;
  }

  const bounds = getAbsoluteBounds(target.viewportRef.current);
  if (!bounds) {
    return;
  }

  for (const event of events) {
    if (event.button !== 64 && event.button !== 65) {
      continue;
    }
    if (!isInside(event.column, event.row, bounds)) {
      continue;
    }
    const next = scrollByWheel(
      target.offset,
      target.lineCount,
      target.viewportHeight,
      event.button === 64 ? "up" : "down",
    );
    if (next !== target.offset) {
      target.onOffsetChange(next);
    }
  }
};
