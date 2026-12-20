import { entrances, SHOWN, transitions } from "@/theme/motion";
import MotionBox from "./MotionBox";

/** Animates its content in when it mounts. `from` is a key of `entrances`; give it a new `key` to replay. */
export default function Reveal({
  from = "fade",
  delay = 0,
  disabled = false,
  transition = transitions.smooth,
  ...props
}) {
  return (
    <MotionBox
      initial={disabled ? false : entrances[from]}
      animate={SHOWN}
      transition={{ ...transition, delay }}
      {...props}
    />
  );
}
