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


// Test route
/*app.get("/", (req, res) => {
  res.status(200).json({
    message: "Job Application Tracker API is running!",
  })
})

app.get("/api/v1/test/protected", authenticate, (req, res) => {
  res.status(200).json({
    message: "You accessed a protected route successfully.",
    user: req.user,
  });
});*/

app.use(errorHandler);

export default app;