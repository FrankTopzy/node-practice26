import { registerUser } from "./auth.service.js";

export const register = async (req, res, next) => {
  try {
    // Registration logic will go here.
    const newUser = await registerUser(req.body);

    res.status(201).json({
      message: "User registered successfully.",
      user: newUser
    })

  } catch (error) {
    next(error);
  }
}

export const login = (req, res, next) => {
  try {
    // Login logic will go here.
  } catch(error) {
    next(error);
  }
}