import fs from "node:fs/promises";
import path from "node:path";
import config from "../config/index.js";

export const PROFILE_URL_PREFIX = "/uploads/";

/** Where an uploaded profile or group photo is served. */
export const toProfileUrl = (file) => `${PROFILE_URL_PREFIX}${file.filename}`;

/** Deletes an uploaded profile or group photo; anything else is left alone. */
export const removeProfileImage = async (publicUrl) => {
  if (!publicUrl?.startsWith(PROFILE_URL_PREFIX)) return;
  const filePath = path.join(config.profilesDir, path.basename(publicUrl));
  await fs.unlink(filePath).catch(() => {});
};
