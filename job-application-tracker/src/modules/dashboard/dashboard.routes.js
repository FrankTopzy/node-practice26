import { Router } from 'express'
import  authenticate  from '../../middlewares/authenticate.js'
import { getDashboardStatsController } from './dashboard.controller.js'

const router = Router();

router.get("/", authenticate, getDashboardStatsController);

export default router;