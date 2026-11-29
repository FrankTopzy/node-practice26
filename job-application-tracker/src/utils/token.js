import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import { env } from "../config/env.js";

// Generate short-lived access token
export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      sub: user.id,
    },
    env.JWT_SECRET,
    {
      expiresIn: "15m",
    }
  );
};

// Generate cryptographically secure refresh token
export const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString("hex");
};

// Hash refresh token before storing it
export const hashRefreshToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export const verifyAccessToken = (token) => {
  return jwt.verify(token, env.JWT_SECRET);
};