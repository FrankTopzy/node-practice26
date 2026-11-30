import { Router } from "express";
import { register, login, refresh, logout, getCsrfToken } from "./auth.controller.js";
import { loginSchema, registerSchema } from "./auth.validation.js";
import { validate } from "../../middlewares/validate.js";
import verifyCsrf from "../../middlewares/verify-csrf.js";

const router = Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post("/refresh", verifyCsrf, refresh);
router.post("/logout", verifyCsrf, logout);
router.get("/csrf-token", getCsrfToken);

export default router;