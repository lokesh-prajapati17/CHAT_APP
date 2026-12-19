import { motion } from "motion/react";
import Box from "@mui/material/Box";

/** A Box that also takes motion props: initial, animate, exit, layout, ... */
const MotionBox = motion.create(Box);

export default MotionBox;
