import { createApplication, deleteApplication, getApplicationById, getUserApplications, updateApplication } from "./application.service.js";



export const createApplicationController = async (req, res, next) => {
  try {

    const application = await createApplication(req.user.id, req.body);

    res.status(201).json({
      message: "Application created successfully.",
      application,
    });
  } catch(error) {
    next(error);
  }
}

export const getUserApplicationsController = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, search, sortBy = "createdAt", sortOrder = "desc" } = req.query;

    const result = await getUserApplications(
      req.user.id,
      page,
      limit,
      status,
      search,
      sortBy, 
      sortOrder
    );

    res.status(200).json({
      message: "Applications retrieved successfully.",
      count: result.applications.length,
      applications: result.applications,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getApplicationByIdController = async (req, res, next) => {
  try {
    const application = await getApplicationById(req.user.id, req.params.applicationId);

    res.status(200).json({
      message: "Application retrieved successfully.",
      application,
    });
  } catch(error) {
    next(error)
  }
}

export const updateApplicationController = async (req, res, next) => {
  try{
    const application = await updateApplication(
      req.user.id,
      req.params.applicationId,
      req.body
    )

    res.status(200).json({
      message: "Application updated successfully.",
      application,
    });
  } catch(error) {
    next(error);
  }
}

export const deleteApplicationController = async (req, res, next) => {
  try {
    await deleteApplication(req.user.id, req.params.applicationId)

    res.status(204).end();
  } catch(error) {
    next(error)
  }
}