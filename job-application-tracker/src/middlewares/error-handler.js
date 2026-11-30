import { env } from  '../config/env.js';


export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  console.error(err);

  res.status(statusCode).json({
    message: statusCode === 500 && env.NODE_ENV === "production"  ? "Internal server Error" : err.message || "Something went wrong",
    
    ...(env.NODE_ENV === "development" && {
      stack: err.stack,
    }),
  });
};