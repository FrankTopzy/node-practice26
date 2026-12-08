import { describe, it, expect, afterAll } from "vitest";
import request from "supertest";
import crypto from "node:crypto";
import app from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import { hashRefreshToken } from "../src/utils/token.js";

const createUniqueEmail = () => {
  return `auth-test-${crypto.randomUUID()}@example.com`;
};

const validUser = () => ({
  name: "Auth Test User",
  email: createUniqueEmail(),
  password: "TestPassword123!",
});

afterAll(async () => {
  const users = await prisma.user.findMany({
    where: {
      email: {
        startsWith: "auth-test-",
      },
    },
    select: {
      id: true,
    },
  });

  const userIds = users.map((user) => user.id);

  if (userIds.length > 0) {
    await prisma.refreshToken.deleteMany({
      where: {
        userId: {
          in: userIds,
        },
      },
    });

    await prisma.user.deleteMany({
      where: {
        id: {
          in: userIds,
        },
      },
    });
  }

  await prisma.$disconnect();
});

describe("Authentication - Registration", () => {
  it("should register a new user", async () => {
    const userData = validUser();

    const response = await request(app)
      .post("/api/v1/auth/register")
      .send(userData);

    expect(response.status).toBe(201);
    expect(response.body.user).toMatchObject({
      name: userData.name,
      email: userData.email,
    });

    expect(response.body.user.passwordHash).toBeUndefined();
  });

  it("should reject duplicate email registration", async () => {
    const userData = validUser();

    await request(app)
      .post("/api/v1/auth/register")
      .send(userData);

    const response = await request(app)
      .post("/api/v1/auth/register")
      .send(userData);

    expect(response.status).toBe(409);
    expect(response.body.message).toBe("Email already registered.");
  });

  it("should reject invalid registration data", async () => {
    const response = await request(app)
      .post("/api/v1/auth/register")
      .send({
        name: "A",
        email: "invalid-email",
        password: "123",
      });

    expect(response.status).toBe(400);
  });
});

describe("Authentication - Login", () => {
  it("should login an existing user", async () => {
    const userData = validUser();

    await request(app)
      .post("/api/v1/auth/register")
      .send(userData);

    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({
        email: userData.email,
        password: userData.password,
      });

    expect(response.status).toBe(200);
    expect(response.body.accessToken).toBeDefined();
    expect(response.body.user.email).toBe(userData.email);
    expect(response.body.user.passwordHash).toBeUndefined();

    expect(response.headers["set-cookie"]).toEqual(
      expect.arrayContaining([
        expect.stringContaining("refreshToken="),
      ])
    );
  });

  it("should reject an incorrect password", async () => {
    const userData = validUser();

    await request(app)
      .post("/api/v1/auth/register")
      .send(userData);

    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({
        email: userData.email,
        password: "WrongPassword123!",
      });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Invalid email or password.");
  });

  it("should reject an unknown email", async () => {
    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({
        email: createUniqueEmail(),
        password: "TestPassword123!",
      });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Invalid email or password.");
  });
});

describe("Authentication - CSRF", () => {
  it("should issue a CSRF token", async () => {
    const response = await request(app)
      .get("/api/v1/auth/csrf-token");

    expect(response.status).toBe(200);
    expect(response.body.csrfToken).toBeDefined();

    expect(response.headers["set-cookie"]).toEqual(
      expect.arrayContaining([
        expect.stringContaining("csrfToken="),
      ])
    );
  });

  it("should reject refresh requests without a valid CSRF token", async () => {
    const response = await request(app)
      .post("/api/v1/auth/refresh");

    expect(response.status).toBe(403);
    expect(response.body.message).toBe(
      "Invalid or missing CSRF token."
    );
  });

  it("should reject a mismatched CSRF token", async () => {
    const agent = request.agent(app);

    const csrfResponse = await agent
      .get("/api/v1/auth/csrf-token");

    const response = await agent
      .post("/api/v1/auth/refresh")
      .set("X-CSRF-Token", "incorrect-csrf-token");

    expect(response.status).toBe(403);
    expect(response.body.message).toBe(
      "Invalid or missing CSRF token."
    );
  });
});


describe("Authentication - Refresh Token", () => {
  it("should rotate the refresh token successfully", async () => {
    const agent = request.agent(app);
    const userData = validUser();

    await agent
      .post("/api/v1/auth/register")
      .send(userData);

    await agent
      .post("/api/v1/auth/login")
      .send({
        email: userData.email,
        password: userData.password,
      });

    const csrfResponse = await agent
      .get("/api/v1/auth/csrf-token");

    const oldToken = await prisma.refreshToken.findFirst({
      where: {
        user: {
          email: userData.email,
        },
      },
    });

    const response = await agent
      .post("/api/v1/auth/refresh")
      .set("X-CSRF-Token", csrfResponse.body.csrfToken);

    expect(response.status).toBe(200);
    expect(response.body.accessToken).toBeDefined();
    expect(response.body.user.email).toBe(userData.email);

    const updatedOldToken = await prisma.refreshToken.findUnique({
      where: { id: oldToken.id },
    });

    expect(updatedOldToken.revoked).toBe(true);

    const activeTokens = await prisma.refreshToken.findMany({
      where: {
        userId: oldToken.userId,
        revoked: false,
      },
    });

    expect(activeTokens).toHaveLength(1);
  });

  it("should reject refresh requests with an invalid refresh token", async () => {
    const agent = request.agent(app);

    const csrfResponse = await agent
      .get("/api/v1/auth/csrf-token");

    const csrfCookie = csrfResponse.headers["set-cookie"]
      .find((cookie) => cookie.startsWith("csrfToken="))
      .split(";")[0];

    const response = await agent
      .post("/api/v1/auth/refresh")
      .set(
        "Cookie",
        `${csrfCookie}; refreshToken=invalid-refresh-token`
      )
      .set("X-CSRF-Token", csrfResponse.body.csrfToken);

    expect(response.status).toBe(401);
    expect(response.body.message).toBe(
      "Invalid or expired refresh token"
    );
  });

  it("should reject reuse of an old refresh token", async () => {
    const agent = request.agent(app);
    const userData = validUser();

    await agent
      .post("/api/v1/auth/register")
      .send(userData);

    const loginResponse = await agent
      .post("/api/v1/auth/login")
      .send({
        email: userData.email,
        password: userData.password,
      });

    const oldRefreshCookie = loginResponse.headers["set-cookie"]
      .find((cookie) => cookie.startsWith("refreshToken="))
      .split(";")[0];

    const csrfResponse = await agent
      .get("/api/v1/auth/csrf-token");

    const csrfCookie = csrfResponse.headers["set-cookie"]
      .find((cookie) => cookie.startsWith("csrfToken="))
      .split(";")[0];

    // First refresh should succeed.
    const firstRefresh = await agent
      .post("/api/v1/auth/refresh")
      .set("X-CSRF-Token", csrfResponse.body.csrfToken);

    expect(firstRefresh.status).toBe(200);

    // Attempt to reuse the original refresh token.
    const secondRefresh = await request(app)
      .post("/api/v1/auth/refresh")
      .set("Cookie", `${csrfCookie}; ${oldRefreshCookie}`)
      .set("X-CSRF-Token", csrfResponse.body.csrfToken);

    expect(secondRefresh.status).toBe(401);
    expect(secondRefresh.body.message).toBe(
      "Invalid or expired refresh token"
    );
  });

  it("should reject an expired refresh token", async () => {
    const agent = request.agent(app);
    const userData = validUser();

    await agent
      .post("/api/v1/auth/register")
      .send(userData);

    const loginResponse = await agent
      .post("/api/v1/auth/login")
      .send({
        email: userData.email,
        password: userData.password,
      });

    const refreshCookie = loginResponse.headers["set-cookie"]
      .find((cookie) => cookie.startsWith("refreshToken="))
      .split(";")[0];

    const rawToken = refreshCookie.split("=")[1];

    await prisma.refreshToken.update({
      where: {
        tokenHash: hashRefreshToken(rawToken),
      },
      data: {
        expiresAt: new Date(Date.now() - 1000),
      },
    });

    const csrfResponse = await agent
      .get("/api/v1/auth/csrf-token");

    const csrfCookie = csrfResponse.headers["set-cookie"]
      .find((cookie) => cookie.startsWith("csrfToken="))
      .split(";")[0];

    const response = await agent
      .post("/api/v1/auth/refresh")
      .set("Cookie", `${csrfCookie}; ${refreshCookie}`)
      .set("X-CSRF-Token", csrfResponse.body.csrfToken);

    expect(response.status).toBe(401);
    expect(response.body.message).toBe(
      "Invalid or expired refresh token"
    );
  });
});

describe("Authentication - Logout", () => {
  it("should revoke the user's refresh token", async () => {
    const agent = request.agent(app);
    const userData = validUser();

    await agent
      .post("/api/v1/auth/register")
      .send(userData);

    await agent
      .post("/api/v1/auth/login")
      .send({
        email: userData.email,
        password: userData.password,
      });

    const csrfResponse = await agent
      .get("/api/v1/auth/csrf-token");

    const response = await agent
      .post("/api/v1/auth/logout")
      .set("X-CSRF-Token", csrfResponse.body.csrfToken);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Logged out successfully.");

    const tokens = await prisma.refreshToken.findMany({
      where: {
        user: {
          email: userData.email,
        },
      },
    });

    expect(tokens).toHaveLength(1);
    expect(tokens[0].revoked).toBe(true);
  });
});