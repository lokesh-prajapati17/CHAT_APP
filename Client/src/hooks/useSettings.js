import { use } from "react";
import { SettingsContext } from "@/context/SettingsContext";

export default function useSettings() {
  const context = use(SettingsContext);
  if (!context) throw new Error("useSettings must be used inside <SettingsProvider>");
  return context;
}
