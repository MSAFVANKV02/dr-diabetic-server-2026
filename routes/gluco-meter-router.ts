import { Router } from "express";
import {
  createNewGlucometerReading,
  getMyGlucometerReadings,
} from "../controllers/gluco-meter/glucometer.controller.js";
import { verifyToken } from "../middleware/authMiddleWare.js";

const router = Router();

// All glucometer routes require authentication
router.use(verifyToken);

router.post("/create", createNewGlucometerReading);
router.get("/records", getMyGlucometerReadings);

export default router;