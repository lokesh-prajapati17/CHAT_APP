import mongoose from "mongoose";
import ApiError from "./ApiError.js";

export const assertObjectId = (id, label = "id") => {
  if (typeof id !== "string" || !mongoose.isValidObjectId(id)) {
    throw ApiError.badRequest(`Invalid ${label}`);
  }
};

/** Makes user input safe to use inside a regular expression. */
export const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
