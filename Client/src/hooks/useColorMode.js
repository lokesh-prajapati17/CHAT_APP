import { use } from "react";
import { ColorModeContext } from "@/context/ColorModeContext";

export default function useColorMode() {
  const context = use(ColorModeContext);
  if (!context) throw new Error("useColorMode must be used inside <ColorModeProvider>");
  return context;
}
