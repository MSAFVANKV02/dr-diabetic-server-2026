import { Router } from "express";
import {
  createNewGlucometerReading,
  getMyGlucometerReadings,
} from "../controllers/gluco-meter/glucometer.controller";
import { verifyToken } from "../middleware/authMiddleWare";

const router = Router();

// All glucometer routes require authentication
router.use(verifyToken);

router.post("/create", createNewGlucometerReading);
router.get("/list", getMyGlucometerReadings);

export default router;