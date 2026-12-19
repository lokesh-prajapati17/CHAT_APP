import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import config from "./config/index.js";
import routes from "./Routes/index.js";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";

const app = express();
app.set("trust proxy", config.trustProxy);

// Allow the client (a different origin) to load uploaded avatars.
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: config.clientUrls, credentials: true }));
app.use(express.json());
app.use(cookieParser());
if (config.nodeEnv === "development") app.use(morgan("dev"));

app.use("/uploads", express.static(config.uploadsDir));
app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

export default app;
