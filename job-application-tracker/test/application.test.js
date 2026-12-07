
import { describe, it, expect, beforeAll, afterAll, } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import { generateAccessToken } from "../src/utils/token.js";
import { createTestUser } from "./helpers/create-test-user.js";

let testUser;

beforeAll(async () => {
  testUser = await createTestUser();
});

afterAll(async () => {
  if (testUser) {
    await prisma.user.delete({
      where: {
        id: testUser.id,
      },
    });
  }

  await prisma.$disconnect();
});

describe("Application API", () => {
  it("should return 404 for an unknown route", async () => {
    const response = await request(app).get("/api/v1/unknown-route");

    expect(response.status).toBe(404);
  });

  describe("Authentication", () => {
    it("should reject requests without an access token", async () => {
      const response = await request(app).get("/api/v1/applications");

      expect(response.status).toBe(401);
      expect(response.body.message).toBe("Authentication Required");
    });

    it("should reject requests with an invalid access token", async () => {
      const response = await request(app)
        .get("/api/v1/applications")
        .set("Authorization", "Bearer invalid-token");

      expect(response.status).toBe(401);
      expect(response.body.message).toBe("Invalid or expired token.");
    });

    it("should allow authenticated users to access their applications", async () => {
      const accessToken = generateAccessToken(testUser);

      const response = await request(app)
        .get("/api/v1/applications")
        .set("Authorization", `Bearer ${accessToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("applications");
      expect(response.body.count).toBe(0);
    });
  });


  describe("Application CRUD", () => {
    it("should create a new application for an authenticated user", async () => {
      const accessToken = generateAccessToken(testUser);

      const applicationData = {
        company: "Google",
        jobTitle: "Frontend Developer",
        jobDescription: "Build user interfaces using React.",
        location: "Remote",
      };

      const response = await request(app)
        .post("/api/v1/applications")
        .set("Authorization", `Bearer ${accessToken}`)
        .send(applicationData);

      expect(response.status).toBe(201);

      expect(response.body.message).toBe(
        "Application created successfully."
      );

      expect(response.body.application).toMatchObject({
        company: "Google",
        jobTitle: "Frontend Developer",
        jobDescription: "Build user interfaces using React.",
        location: "Remote",
        status: "WISHLIST",
        userId: testUser.id,
      });

      expect(response.body.application.id).toBeDefined();
    });

    it("should retrieve an application belonging to the authenticated user", async () => {
      const accessToken = generateAccessToken(testUser);

      // Create an application first.
      const application = await prisma.application.create({
        data: {
          company: "Microsoft",
          jobTitle: "Backend Developer",
          userId: testUser.id,
        },
      });

      const response = await request(app)
        .get(`/api/v1/applications/${application.id}`)
        .set("Authorization", `Bearer ${accessToken}`);

      expect(response.status).toBe(200);
      expect(response.body.message).toBe("Application retrieved successfully.");
      expect(response.body.application).toMatchObject({
        id: application.id,
        company: "Microsoft",
        jobTitle: "Backend Developer",
        userId: testUser.id,
      });
    });

    it("should not allow a user to retrieve another user's application", async () => {
      const accessToken = generateAccessToken(testUser);

      // Create another user.
      const anotherUser = await createTestUser();

      // Create an application belonging to that user.
      const application = await prisma.application.create({
        data: {
          company: "Amazon",
          jobTitle: "Software Engineer",
          userId: anotherUser.id,
        },
      });

      const response = await request(app)
        .get(`/api/v1/applications/${application.id}`)
        .set("Authorization", `Bearer ${accessToken}`);

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Application not found.");

      // Clean up the second user's data.
      await prisma.user.delete({
        where: { id: anotherUser.id },
      });
    });

    //Successfully update an application
    it("should update an application belonging to the authenticated user", async () => {
      const accessToken = generateAccessToken(testUser);

      const application = await prisma.application.create({
        data: {
          company: "Google",
          jobTitle: "Frontend Developer",
          userId: testUser.id,
        },
      });

      const response = await request(app)
        .patch(`/api/v1/applications/${application.id}`)
        .set("Authorization", `Bearer ${accessToken}`)
        .send({
          company: "Microsoft",
          status: "APPLIED",
        });

      expect(response.status).toBe(200);
      expect(response.body.message).toBe("Application updated successfully.");
      expect(response.body.application).toMatchObject({
        id: application.id,
        company: "Microsoft",
        status: "APPLIED",
      })
    })    //should not allow a user to update another user's application;

    //Prevent users from updating another user's application
    it("should not allow a user to update another user's application", async () => {
      const accessToken = generateAccessToken(testUser);
      const anotherUser = await createTestUser();

      const application = await prisma.application.create({
        data: {
          company: "Amazon",
          jobTitle: "Backend Developer",
          userId: anotherUser.id,
        },
      });

      const response = await request(app)
        .patch(`/api/v1/applications/${application.id}`)
        .set("Authorization", `Bearer ${accessToken}`)
        .send({
          company: "Updated Company",
        });

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Application not found.");

      await prisma.user.delete({
        where: { id: anotherUser.id },
      });
    });

    //Reject invalid update data
    it("should reject invalid application update data", async () => {
      const accessToken = generateAccessToken(testUser);

      const application = await prisma.application.create({
        data: {
          company: "Google",
          jobTitle: "Frontend Developer",
          userId: testUser.id,
        },
      });

      const response = await request(app)
        .patch(`/api/v1/applications/${application.id}`)
        .set("Authorization", `Bearer ${accessToken}`)
        .send({
          company: "A",
        });

      expect(response.status).toBe(400);
    });


    

  });
});
