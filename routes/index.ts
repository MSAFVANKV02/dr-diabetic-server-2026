import { Router } from "express";

import glucoseRoutes from "./gluco-meter-router.js";
import authRoutes from "./auth.route.js";

const router = Router();

router.use("/glucose", glucoseRoutes);
router.use("/auth", authRoutes);

export default router;
