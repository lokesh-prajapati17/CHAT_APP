import { AnimatePresence } from "motion/react";
import MotionBox from "./MotionBox";

const CLOSED = { height: 0, opacity: 0 };

/** Opens and closes its content by height, moving whatever is below it smoothly. */
export default function Expand({ open, children }) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <MotionBox
          initial={CLOSED}
          animate={{ height: "auto", opacity: 1 }}
          exit={CLOSED}
          sx={{ overflow: "hidden", flexShrink: 0 }}
        >
          {children}
        </MotionBox>
      )}
    </AnimatePresence>
  );
}
