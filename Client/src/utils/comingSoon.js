import toastService from "@/services/toastService";

/** For buttons in the design whose feature is not built yet. */
export const comingSoon = (feature) => () =>
  toastService.info("We are still building this feature.", { title: `${feature} coming soon`, id: "coming-soon" });
