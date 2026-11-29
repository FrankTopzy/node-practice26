import bcrypt from 'bcrypt';
import { prisma } from "../../lib/prisma.js";
import AppError from "../../utils/app-error.js";

export const registerUser = async (userData) => {
  // Registration business logic will go here.
  const existingUser = await prisma.user.findUnique({
    where: {
      email: userData.email
    }
  })

  if (existingUser) {
    throw new AppError("Email already registered.", 409);
  }

  const hashpwd = await bcrypt.hash(userData.password, 12);

  let newUser;

  try {
    newUser = await prisma.user.create({
      data: {
        name: userData.name,
        email: userData.email,
        passwordHash: hashpwd,
      },
      select: {
        id: true,
        name: true,
        email: true
      }
    });
  } catch (error) {
    if (error.code === "P2002") {
      throw new AppError("Email already registered", 409);
    }

    throw error;
  }

  return newUser
};

export const loginUser = async (credentials) => {
  // Login business logic will go here.
};