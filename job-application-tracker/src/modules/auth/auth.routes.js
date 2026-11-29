import { Router } from "express";
import { register, login, refresh } from "./auth.controller.js";
import { loginSchema, registerSchema } from "./auth.validation";
import { validate } from "../../middlewares/validate";

const router = Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post("/refresh", refresh);

export default router;