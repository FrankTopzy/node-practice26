import { prisma } from "../../lib/prisma.js";
import AppError from "../../utils/app-error.js";



export const createApplication = async (userId, applicationData) => {
  const application = await prisma.$transaction(async (tx) => {
    const createdApplication  = await tx.application.create({
      data: {
        ...applicationData, 
        userId,
      }
    })

    await tx.applicationActivity.create({
      data: {
        applicationId: createdApplication.id,
        newStatus: createdApplication.status,
        source: "MANUAL",
        description: "Application created",
      },
    })

    return createdApplication;
  })

  return application;
}

export const getUserApplications = async (userId, page = 1, limit = 10, status, search,) => {
  // Normalize and constrain pagination parameters.
  const currentPage = Math.max(1, Math.floor(Number(page) || 1));

  const pageSize = Math.min(100, Math.max(1, Math.floor(Number(limit) || 10)));

  // Calculate how many records to skip.
  const skip = (currentPage - 1) * pageSize;

  // Only retrieve this user's applications.
  const where = {
    userId,
    ...(status && { status }),
    ...(search && {
      OR: [
        {
          company: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          jobTitle: {
            contains: search,
            mode: "insensitive",
          },
        },
      ],
    }),
  };

  // Retrieve records and total count.
  const [applications, totalApplications] = await Promise.all([
    prisma.application.findMany({
      where,
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: pageSize,
    }),

    prisma.application.count({
      where,
      
    }),
  ]);

  const totalPages = Math.ceil(totalApplications / pageSize);

  return {
    applications,
    pagination: {
      currentPage,
      limit: pageSize,
      totalApplications,
      totalPages,
      hasNextPage: currentPage < totalPages,
      hasPreviousPage: currentPage > 1 && totalPages > 0,
    },
  };
};


export const getApplicationById = async (userId, applicationId) => {
  const application = await prisma.application.findFirst({
    where: {
      id: applicationId,
      userId
    }
  })

  if (!application) {
    throw new AppError("Application not found.", 404);
  }

  return application;
}

export const updateApplication = async (userId, applicationId, updateData) => {
  const updatedApplication = await prisma.$transaction(async (tx) => {
    const existingApplication = await tx.application.findFirst({
      where: {
        id: applicationId,
        userId
      },
    })

    if (!existingApplication) {
      throw new AppError("Application not found.", 404);
    }

    const updated = await tx.application.update({
      where: {
        id: existingApplication.id,
      },
      data: updateData
    })

    // Only log an activity when the status actually changes.
    if(updateData.status && updateData.status !== existingApplication.status) {
      await tx.applicationActivity.create({
        data: {
          applicationId: existingApplication.id,
          previousStatus: existingApplication.status,
          newStatus: updateData.status,
          source: "MANUAL",
          description: "Application status updated"
        },
      });
    }

    return updated;
  })

  return updatedApplication;
}

export const deleteApplication = async (userId, applicationId) => {
  const existingApplication = await prisma.application.findFirst({
    where: {
      id: applicationId,
      userId,
    },
  });

  if (!existingApplication) {
    throw new AppError("Application not found.", 404)
  }

  await prisma.application.delete({
    where: {
      id: applicationId,
    }
  });
}