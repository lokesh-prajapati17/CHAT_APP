import { transitions } from "@/theme/motion";
import { radius } from "@/theme/tokens";
import MotionBox from "./MotionBox";

/**
 * Highlight behind the selected item of a group. Render it only in that item,
 * with the same `group` everywhere, and it slides to the next one.
 * The item needs `position: "relative"`, and its content a higher z-index.
 */
export default function ActivePill({ group, sx }) {
  return (
    <MotionBox
      aria-hidden
      layoutId={group}
      transition={transitions.spring}
      // Set here, not in sx, so motion can correct it while the pill moves
      style={{ borderRadius: radius }}
      sx={{
        position: "absolute",
        inset: 0,
        boxSizing: "border-box",
        pointerEvents: "none",
        ...sx,
      }}
    />
  );
}
