import { getDashboardStats } from "./dashboard.service.js";

export const getDashboardStatsController = async (req, res, next) => {
  try {
    const stats = await getDashboardStats(req.user.id);

    res.status(200).json({
      message: "Dashboard statistics retrieved successfully.",
      stats,
    })
  } catch (error) {
    next(error)
  }
}