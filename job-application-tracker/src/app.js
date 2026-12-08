import { env } from "./config/env.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import authRoutes from "./modules/auth/auth.routes.js";
import { errorHandler } from "./middlewares/error-handler.js";
//import authenticate from "./middlewares/authenticate.js";
import applicationRoutes from "./modules/applications/application.routes.js";
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";


const app = express();

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "healthy",
    message: "Job Application Tracker API is running.",
  });
});

app.use(helmet());

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
)

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());


// API routes
app.use('/api/v1/auth', authRoutes);

app.use('/api/v1/applications', applicationRoutes)

app.use('/api/v1/dashboard', dashboardRoutes)

app.use((req, res) => {
  res.status(404).json({
    message: `Route ${req.originalUrl} not found.`,
  });
});

app.use(errorHandler);

export default app;