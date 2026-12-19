import mongoose from "mongoose";
import config from "./index.js";

const connectDB = async () => {
  await mongoose.connect(config.mongoUrl);
  console.log(`MongoDB connected: ${mongoose.connection.name}`);
};

export default connectDB;
