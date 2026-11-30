import { Router } from "express";
import { createApplicationController, getApplicationByIdController, getUserApplicationsController, updateApplicationController, deleteApplicationController } from "./application.controller.js";
import authenticate from "../../middlewares/authenticate.js";
import { validate } from "../../middlewares/validate.js";
import { createApplicationSchema, updateApplicationSchema } from "./application.validation.js";

const router = Router();

router.route("/")
  .post(authenticate, validate(createApplicationSchema), createApplicationController)
  .get(authenticate, getUserApplicationsController)

router.route("/:applicationId")
  .get(authenticate, getApplicationByIdController)
  .patch(authenticate, validate(updateApplicationSchema), updateApplicationController)
  .delete(authenticate, deleteApplicationController)

export default router;