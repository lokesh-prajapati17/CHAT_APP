import { AnimatePresence, useIsPresent } from "motion/react";
import Box from "@mui/material/Box";
import { entrances, exits, SHOWN, transitions } from "@/theme/motion";
import MotionBox from "./MotionBox";

// Functions of `from`, so the pane that leaves follows the newest direction.
const VARIANTS = {
  enter: (from) => entrances[from],
  shown: SHOWN,
  exit: (from) => ({ ...exits[from], transition: transitions.quick }),
};

function Pane({ from, children }) {
  const isPresent = useIsPresent();

  return (
    <MotionBox
      inert={!isPresent} // a pane on its way out takes no clicks or focus
      custom={from}
      variants={VARIANTS}
      initial="enter"
      animate="shown"
      exit="exit"
      sx={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {children}
    </MotionBox>
  );
}

/**
 * Fills its space with one pane at a time. A new `paneKey` moves the old pane out
 * while the new one comes in. `from` is the side it comes from, a key of `exits`.
 * With `appear` the first pane animates in too.
 */
export default function SwapPane({
  paneKey,
  from = "fade",
  appear = false,
  sx,
  children,
}) {
  return (
    <Box
      sx={{
        position: "relative",
        flex: 1,
        minHeight: 0,
        overflow: "clip", // unlike "hidden", focusing a field cannot scroll it
        ...sx,
      }}
    >
      <AnimatePresence initial={appear} custom={from}>
        <Pane key={paneKey} from={from}>
          {children}
        </Pane>
      </AnimatePresence>
    </Box>
  );
}
