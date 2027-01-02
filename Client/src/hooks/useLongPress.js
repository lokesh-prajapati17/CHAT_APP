import { useEffect, useRef } from "react";

const HOLD_MS = 450;
const MOVE_TOLERANCE = 10; // px a finger may move before it counts as a scroll

/** Things with a menu of their own in the browser. */
const hasOwnMenu = (target) => Boolean(target.closest("a, img, video"));

/**
 * Props for an element that opens a menu with a right click, or by holding a finger on it.
 * `onOpen(element)` gets that element. Text that was selected first keeps the browser's menu.
 */
export default function useLongPress(onOpen) {
  const timer = useRef(null);
  const start = useRef(null);
  const hadSelection = useRef(false);
  const opened = useRef(false); // by the touch going on now

  const cancel = () => clearTimeout(timer.current);
  useEffect(() => () => clearTimeout(timer.current), []);

  if (!onOpen) return {};
  return {
    onMouseDown: () => {
      opened.current = false;
      // A right click can select a word by itself, so look before it does
      hadSelection.current = Boolean(window.getSelection()?.toString());
    },
    onContextMenu: (event) => {
      if (hasOwnMenu(event.target) || hadSelection.current) return;
      event.preventDefault();
      cancel();
      if (opened.current) return; // the hold opened it already
      opened.current = true;
      window.getSelection()?.removeAllRanges();
      onOpen(event.currentTarget);
    },
    // iPhones have no contextmenu event
    onTouchStart: (event) => {
      cancel();
      hadSelection.current = false;
      opened.current = false;
      if (event.touches.length > 1 || hasOwnMenu(event.target)) return;
      const element = event.currentTarget;
      const { clientX, clientY } = event.touches[0];
      start.current = { x: clientX, y: clientY };
      timer.current = setTimeout(() => {
        opened.current = true;
        onOpen(element);
      }, HOLD_MS);
    },
    onTouchMove: (event) => {
      const { clientX, clientY } = event.touches[0];
      const { x, y } = start.current ?? { x: clientX, y: clientY };
      if (Math.hypot(clientX - x, clientY - y) > MOVE_TOLERANCE) cancel();
    },
    onTouchEnd: (event) => {
      cancel();
      // Otherwise lifting the finger counts as a tap beside the menu, which closes it
      if (opened.current) event.preventDefault();
    },
    onTouchCancel: cancel,
  };
}
