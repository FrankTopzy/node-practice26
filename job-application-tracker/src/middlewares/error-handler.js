import { env } from  '../config/env.js';


export const errorHandler = (err, req, res, next) => {
  const statuscode = err.statuscode || 500;

  console.error(err);

  res.status(statuscode).json({
    message: statuscode === 500 && env.NODE_ENV === "production"  ? "Internal server Error" : err.message || "Something went wrong",
    
    ...(env.NODE_ENV === "development" && {
      stack: err.stack,
    }),
  });
};