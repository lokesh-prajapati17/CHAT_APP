import mongoose from "mongoose";
import ApiError from "./ApiError.js";

export const assertObjectId = (id, label = "id") => {
  if (!mongoose.isValidObjectId(id)) {
    throw ApiError.badRequest(`Invalid ${label}`);
  }
};

export const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
