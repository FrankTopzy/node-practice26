import bcrypt from 'bcrypt';
import { prisma } from "../../lib/prisma.js";
import AppError from "../../utils/app-error.js";
import { generateAccessToken, generateRefreshToken, hashRefreshToken, } from "../../utils/token.js";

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
  const user = await prisma.user.findUnique({
    where: {
      email: credentials.email
    },
    select: {
      id: true,
      name: true,
      email: true,
      passwordHash: true
    }
  });

  if (!user) {
    throw new AppError("Invalid email or password.", 401);
  }

  const isMatch = await bcrypt.compare(
    credentials.password,
    user.passwordHash
  );

  if (!isMatch) {
    throw new AppError("Invalid email or password.", 401);
  }

  const accessToken = generateAccessToken(user);

  const refreshToken = generateRefreshToken();

  const tokenHash = hashRefreshToken(refreshToken);

  // Set refresh token expiry to 7 days
  const expiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  )

  await prisma.refreshToken.create({
      data: {
        tokenHash,
        userId: user.id,
        expiresAt
      }
    }
  )

  const { passwordHash, ...safeUser } = user;

  return { user: safeUser, accessToken, refreshToken };
};

export const refreshUserToken = async (refreshToken) => {
  if (!refreshToken) {
    return;
  }

  // Refresh-token rotation logic will go here.
  const tokenHash = hashRefreshToken(refreshToken);

  const storedToken = await prisma.refreshToken.findUnique({
    where: { tokenHash }
  });

  if(!storedToken || storedToken.revoked || storedToken.expiresAt <= new Date()) {
    throw new AppError("Invalid or expired refresh token", 401);
  }

  const foundUser = await prisma.user.findUnique({
    where: {
      id: storedToken.userId 
    },
    select: {
      id: true,
      name: true,
      email: true,
    },
  })

  if(!foundUser) {
    throw new AppError("Invalid or expired refresh token", 401);
  }

  const newRefreshToken = generateRefreshToken();

  const newTokenHash = hashRefreshToken(newRefreshToken);

  const newExpiry = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  )

  const rotated = await prisma.$transaction(async (tx) => {
    const result = await tx.refreshToken.updateMany({
      where: {
        id: storedToken.id,
        revoked: false,
        expiresAt: {
          gt: new Date()
        }
      }, 
      data: {
        revoked: true
      }
    });

    if (result.count !== 1 ) {
      return false;
    }

    await tx.refreshToken.create({
      data: {
        tokenHash: newTokenHash,
        userId: storedToken.userId,
        expiresAt: newExpiry,
      }
    })

    return true;
  });

  if (!rotated) {
    throw new AppError("Invalid or expired refresh token.", 401);
  }

  // Generate new access token
  const accessToken = generateAccessToken(foundUser);

  return { newRefreshToken, accessToken, user: foundUser, }
};

export const logoutuser = async (refreshToken) => {
  if (!refreshToken) {
    return;
  }

  const tokenHash = hashRefreshToken(refreshToken);

  await prisma.refreshToken.updateMany({
    where: {
      tokenHash,
      revoked: false,
    },
    data: {
      revoked: true,
    }
  })
}