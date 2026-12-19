import { toast } from "react-toastify";

/** For buttons in the design whose feature is not built yet. */
export const comingSoon = (feature) => () =>
  toast.info(`${feature} coming soon`, { toastId: `soon-${feature}` });
