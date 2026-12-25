
import { describe, it, expect, beforeAll, afterAll, } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import { generateAccessToken } from "../src/utils/token.js";
import { createTestUser } from "./helpers/create-test-user.js";
import { updateApplicationSchema } from "../src/modules/applications/application.validation.js";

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


    //Successfully delete an application
    it("should delete an application belonging to the authenticated user", async () => {
      const accessToken = generateAccessToken(testUser);

      const application = await prisma.application.create({
        data: {
          company: "Google",
          jobTitle: "Frontend Developer",
          userId: testUser.id,
        },
      });

      const response = await request(app)
        .delete(`/api/v1/applications/${application.id}`)
        .set("Authorization", `Bearer ${accessToken}`);

      expect(response.status).toBe(204);
      expect(response.text).toBe("");

      const deletedApplication = await prisma.application.findUnique({
        where: { id: application.id },
      });

      expect(deletedApplication).toBeNull();
    });


    //Prevent users from deleting another user's application
    it("should not allow a user to delete another user's application", async () => {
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
        .delete(`/api/v1/applications/${application.id}`)
        .set("Authorization", `Bearer ${accessToken}`);

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Application not found.");

      // Confirm the application still exists.
      const existingApplication = await prisma.application.findUnique({
        where: { id: application.id },
      });

      expect(existingApplication).not.toBeNull();

      await prisma.user.delete({
        where: { id: anotherUser.id },
      });
    });

    //Return 404 when deleting a nonexistent application
    it("should return 404 when deleting a nonexistent application", async () => {
      const accessToken = generateAccessToken(testUser);

      const response = await request(app)
        .delete("/api/v1/applications/00000000-0000-4000-8000-000000000000")
        .set("Authorization", `Bearer ${accessToken}`);

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Application not found.");
    });


    //Record an activity when application status changes
    it("should create an activity when application status changes", async () => {
      const accessToken = generateAccessToken(testUser);

      const application = await prisma.application.create({
        data: {
          company: "Google",
          jobTitle: "Frontend Developer",
          userId: testUser.id,
          status: "WISHLIST",
        },
      });

      const response = await request(app)
        .patch(`/api/v1/applications/${application.id}`)
        .set("Authorization", `Bearer ${accessToken}`)
        .send({
          status: "APPLIED",
        });

      expect(response.status).toBe(200);

      const activities = await prisma.applicationActivity.findMany({
        where: {
          applicationId: application.id,
        },
      });

      expect(activities).toHaveLength(1);
      expect(activities[0]).toMatchObject({
        previousStatus: "WISHLIST",
        newStatus: "APPLIED",
        source: "MANUAL",
        description: "Application status updated",
      });
    });

    //Do not create an activity when updating other fields
    it("should not create an activity when non-status fields are updated", async () => {
      const accessToken = generateAccessToken(testUser);

      const application = await prisma.application.create({
        data: {
          company: "Microsoft",
          jobTitle: "Backend Developer",
          userId: testUser.id,
          status: "WISHLIST",
        },
      });

      const response = await request(app)
        .patch(`/api/v1/applications/${application.id}`)
        .set("Authorization", `Bearer ${accessToken}`)
        .send({
          company: "Microsoft Technologies",
        });

      expect(response.status).toBe(200);

      const activities = await prisma.applicationActivity.findMany({
        where: {
          applicationId: application.id,
        },
      });

      expect(activities).toHaveLength(0);
    });


    //Do not create an activity when the status remains unchanged
    it("should not create an activity when application status remains unchanged", async () => {
      const accessToken = generateAccessToken(testUser);

      const application = await prisma.application.create({
        data: {
          company: "Amazon",
          jobTitle: "Software Engineer",
          userId: testUser.id,
          status: "APPLIED",
        },
      });

      const response = await request(app)
        .patch(`/api/v1/applications/${application.id}`)
        .set("Authorization", `Bearer ${accessToken}`)
        .send({
          status: "APPLIED",
        });

      expect(response.status).toBe(200);

      const activities = await prisma.applicationActivity.findMany({
        where: {
          applicationId: application.id,
        },
      });

      expect(activities).toHaveLength(0);
    });

  });

  describe("Dashboard API", () => {
    let dashboardUser;
    let dashboardToken;

    beforeAll(async () => {
      dashboardUser = await createTestUser();
      dashboardToken = generateAccessToken(dashboardUser);
    });

    afterAll(async () => {
      if (dashboardUser) {
        await prisma.user.delete({
          where: { id: dashboardUser.id },
        });
      }
    });

    it("should reject requests without authentication", async () => {
      const response = await request(app)
        .get("/api/v1/dashboard");

      expect(response.status).toBe(401);
    });

    it("should return zero statistics for a user with no applications", async () => {
      const response = await request(app)
        .get("/api/v1/dashboard")
        .set("Authorization", `Bearer ${dashboardToken}`);

      expect(response.status).toBe(200);
      expect(response.body.stats).toMatchObject({
        totalApplications: 0,
        totalInterviews: 0,
        upcomingInterviews: 0,
        recentApplications: [],
      });

      expect(response.body.stats.applicationsByStatus).toEqual({
        WISHLIST: 0,
        APPLIED: 0,
        ASSESSMENT: 0,
        INTERVIEW: 0,
        OFFER: 0,
        REJECTED: 0,
        WITHDRAWN: 0,
      });
    });

    it("should return the correct total applications and status counts", async () => {
      await prisma.application.createMany({
        data: [
          {
            company: "Google",
            jobTitle: "Frontend Developer",
            status: "APPLIED",
            userId: dashboardUser.id,
          },
          {
            company: "Microsoft",
            jobTitle: "Backend Developer",
            status: "APPLIED",
            userId: dashboardUser.id,
          },
          {
            company: "Amazon",
            jobTitle: "Software Engineer",
            status: "INTERVIEW",
            userId: dashboardUser.id,
          },
        ],
      });

      const response = await request(app)
        .get("/api/v1/dashboard")
        .set("Authorization", `Bearer ${dashboardToken}`);

      expect(response.status).toBe(200);
      expect(response.body.stats.totalApplications).toBe(3);
      expect(response.body.stats.applicationsByStatus.APPLIED).toBe(2);
      expect(response.body.stats.applicationsByStatus.INTERVIEW).toBe(1);
      expect(response.body.stats.applicationsByStatus.OFFER).toBe(0);
    });

    it("should return the correct total and upcoming interview counts", async () => {
      const application = await prisma.application.findFirst({
        where: {
          userId: dashboardUser.id,
        },
      });

      await prisma.interview.createMany({
        data: [
          {
            applicationId: application.id,
            stage: "Technical Interview",
            scheduledAt: new Date(Date.now() + 86400000),
          },
          {
            applicationId: application.id,
            stage: "HR Interview",
            scheduledAt: new Date(Date.now() + 172800000),
          },
          {
            applicationId: application.id,
            stage: "Past Interview",
            scheduledAt: new Date(Date.now() - 86400000),
          },
        ],
      });

      const response = await request(app)
        .get("/api/v1/dashboard")
        .set("Authorization", `Bearer ${dashboardToken}`);

      expect(response.status).toBe(200);
      expect(response.body.stats.totalInterviews).toBe(3);
      expect(response.body.stats.upcomingInterviews).toBe(2);
    });

    it("should return no more than five recent applications", async () => {
      await prisma.application.createMany({
        data: Array.from({ length: 6 }, (_, index) => ({
          company: `Company ${index + 1}`,
          jobTitle: `Developer ${index + 1}`,
          userId: dashboardUser.id,
        })),
      });

      const response = await request(app)
        .get("/api/v1/dashboard")
        .set("Authorization", `Bearer ${dashboardToken}`);

      expect(response.status).toBe(200);
      expect(response.body.stats.recentApplications).toHaveLength(5);
    });

    it("should only return statistics belonging to the authenticated user", async () => {
      const anotherUser = await createTestUser();

      await prisma.application.create({
        data: {
          company: "Another User Company",
          jobTitle: "Frontend Developer",
          userId: anotherUser.id,
        },
      });

      const response = await request(app)
        .get("/api/v1/dashboard")
        .set("Authorization", `Bearer ${dashboardToken}`);

      expect(response.status).toBe(200);
      expect(response.body.stats.totalApplications).toBe(9);

      await prisma.user.delete({
        where: { id: anotherUser.id },
      });
    });
  });
});

/*describe("Application schema composition", () => {
  it("should validate an application summary", () => {
    expect(
      applicationSummarySchema.safeParse({
        company: "Google",
        jobTitle: "Frontend Developer",
        status: "APPLIED",
      }).success
    ).toBe(true);
  });

  it("should reject an invalid application summary", () => {
    expect(
      applicationSummarySchema.safeParse({
        company: "G",
        jobTitle: "Frontend Developer",
        status: "APPLIED",
      }).success
    ).toBe(false);
  });

  it("should omit notes from the schema", () => {
    const result = applicationWithoutNotesSchema.safeParse({
      company: "Google",
      jobTitle: "Frontend Developer",
      status: "APPLIED",
    });

    expect(result.success).toBe(true);
  });

  it("should accept the optional source field", () => {
    expect(
      applicationWithSourceSchema.safeParse({
        company: "Google",
        jobTitle: "Frontend Developer",
        source: "LinkedIn",
      }).success
    ).toBe(true);
  });

  it("should reject an empty update", () => {
    expect(updateApplicationSchema.safeParse({}).success).toBe(false);
  });

  it("should accept null appliedAt", () => {
    expect(
      updateApplicationSchema.safeParse({
        appliedAt: null,
      }).success
    ).toBe(true);
  });
});


describe("updateApplicationSchema", () => {
  it("should accept null for location", () => {
    expect(
      updateApplicationSchema.safeParse({ location: null }).success
    ).toBe(true);
  });

  it("should accept null for notes", () => {
    expect(
      updateApplicationSchema.safeParse({ notes: null }).success
    ).toBe(true);
  });

  it("should accept null for jobDescription", () => {
    expect(
      updateApplicationSchema.safeParse({ jobDescription: null }).success
    ).toBe(true);
  });

  it("should accept null for jobUrl", () => {
    expect(
      updateApplicationSchema.safeParse({ jobUrl: null }).success
    ).toBe(true);
  });

  it("should accept an update with optional fields omitted", () => {
    expect(
      updateApplicationSchema.safeParse({ company: "Google" }).success
    ).toBe(true);
  });

  it("should reject null for company", () => {
    expect(
      updateApplicationSchema.safeParse({ company: null }).success
    ).toBe(false);
  });
});*/

describe("updateApplicationSchema", () => {
  it("should reject an empty update", () => {
    expect(updateApplicationSchema.safeParse({}).success).toBe(false);
  });

  it("should accept null appliedAt", () => {
    expect(
      updateApplicationSchema.safeParse({
        appliedAt: null,
      }).success
    ).toBe(true);
  });

  it("should accept null for location", () => {
    expect(
      updateApplicationSchema.safeParse({
        location: null,
      }).success
    ).toBe(true);
  });

  it("should accept null for notes", () => {
    expect(
      updateApplicationSchema.safeParse({
        notes: null,
      }).success
    ).toBe(true);
  });

  it("should accept null for jobDescription", () => {
    expect(
      updateApplicationSchema.safeParse({
        jobDescription: null,
      }).success
    ).toBe(true);
  });

  it("should accept null for jobUrl", () => {
    expect(
      updateApplicationSchema.safeParse({
        jobUrl: null,
      }).success
    ).toBe(true);
  });

  it("should accept an update with optional fields omitted", () => {
    expect(
      updateApplicationSchema.safeParse({
        company: "Google",
      }).success
    ).toBe(true);
  });

  it("should reject null for company", () => {
    expect(
      updateApplicationSchema.safeParse({
        company: null,
      }).success
    ).toBe(false);
  });
});