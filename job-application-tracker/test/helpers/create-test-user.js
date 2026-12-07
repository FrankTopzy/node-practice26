import { prisma } from "../../src/lib/prisma.js";
import bcrypt from "bcrypt";
import crypto from "node:crypto";

export const createTestUser = async () => {
  const hashedPassword = await bcrypt.hash("TestPassword123!", 10);

  const user = await prisma.user.create({
    data: {
      name: "Test User",
      email: `test-${crypto.randomUUID()}@example.com`,
      passwordHash: hashedPassword,
    },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });

  return user;
};