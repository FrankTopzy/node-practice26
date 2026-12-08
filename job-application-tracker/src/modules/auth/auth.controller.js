import { env } from "../../config/env.js";
import { registerUser, loginUser, logoutuser } from "./auth.service.js";
import { refreshUserToken } from "./auth.service.js";
import AppError from "../../utils/app-error.js";
import { generateCsrfToken } from "../../utils/csrf.js";

export const register = async (req, res, next) => {
  try {
    // Registration logic will go here.
    const  newUser = await registerUser(req.body);

    res.status(201).json({
      message: "User registered successfully.",
      user: newUser
    })

  } catch (error) {
    next(error);
  }
}

export const login = async (req, res, next) => {
  try {
    // Login logic will go here.
    const { user, accessToken, refreshToken }= await loginUser(req.body); 

   // Refresh token cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Login Successful",
      user: user,
      accessToken,
    })

  } catch(error) {
    next(error);
  }
}

export const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.cookies;

    if (!refreshToken) {
      throw new AppError("Refresh token required.", 401);
    }

    const { newRefreshToken, accessToken, user } = await refreshUserToken(refreshToken);

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000
    })

    return res.status(200).json({
      message: "Token refreshed successfully.",
      accessToken,
      user,
    });
  } catch (error) {
    next(error)
  }
}

export const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.cookies;

    await logoutuser(refreshToken);

    res.clearCookie("refreshToken", {
      httpOnly: true,
      sameSite: env.NODE_ENV === "production" ? "none" : "lax",
      secure: env.NODE_ENV === "production",
    })

    return res.status(200).json({
      message: "Logged out successfully.",
    });
  } catch (error) {
    next(error)
  }
}

export const getCsrfToken = (req, res, next) => {
  try {
    const { token, signedToken } = generateCsrfToken();

    res.cookie("csrfToken", signedToken, {
      httpOnly: false,
      sameSite: env.NODE_ENV === "production" ? "none" : "lax",
      secure: env.NODE_ENV === "production",
      maxAge: 15 * 60 * 1000,
    });

    return res.status(200).json({
      csrfToken: token,
    })
  } catch (error) {
    next(error)
  }
}