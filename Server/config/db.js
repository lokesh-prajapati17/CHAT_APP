import mongoose from "mongoose";
import config from "./index.js";

const connectDB = async () => {
  await mongoose.connect(config.mongoUrl);
  // Unique usernames and emails depend on these indexes, so a failure must stop the start.
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
  console.log(`MongoDB connected: ${mongoose.connection.name}`);
};

export default connectDB;
