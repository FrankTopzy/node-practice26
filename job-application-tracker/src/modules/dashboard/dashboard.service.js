import { prisma } from "../../lib/prisma.js";

const APPLICATION_STATUSES = [ "WISHLIST", "APPLIED", "ASSESSMENT", "INTERVIEW", "OFFER", "REJECTED", "WITHDRAWN",
]

export const getDashboardStats = async (userId) => {
  const now = new Date();

  const [
    totalApplications,
    applicationsByStatus,
    totalInterviews,
    upcomingInterviews,
    recentApplications,
  ] = await Promise.all([
    prisma.application.count({
      where: { userId },
    }),
    
    prisma.application.groupBy({
      by: ["status"],
      where: { userId },
      _count: {
        _all: true,
      },
    }),

    prisma.interview.count({
      where: {
        application: {
          userId,
        },
      },
    }),

    prisma.interview.count({
      where: {
        scheduledAt: {
          gt: now,
        },
        application: {
          userId,
        },
      },
    }),

    prisma.application.findMany({
      where: { userId },
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
      select: {
        id: true,
        company: true,
        jobTitle: true,
        status: true,
        location: true,
        createdAt: true,
      },
    }),
  ]);

  const statusCounts = Object.fromEntries(
    APPLICATION_STATUSES.map((status) => [
      status,
      applicationsByStatus.find(
        (item) => item.status === status
      )?._count._all ?? 0,
    ])
  );

  return {
    totalApplications,
    applicationsByStatus: statusCounts,
    totalInterviews,
    upcomingInterviews,
    recentApplications,
  };
}