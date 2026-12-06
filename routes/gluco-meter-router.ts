import { Router } from "express";
import {
  createNewGlucometerReading,
  getMyGlucometerReadings,
} from "../controllers/gluco-meter/glucometer.controller.js";
import { verifyToken } from "../middleware/authMiddleWare.js";
import {
  deleteGlucometerReading,
  updateGlucometerReading,
} from "../controllers/gluco-meter/update.glucometer.controller.js";

const router = Router();

// All glucometer routes require authentication
router.use(verifyToken);

router.post("/create", createNewGlucometerReading);
router.get("/records", getMyGlucometerReadings);

router.patch("/records/:id", updateGlucometerReading);
router.delete("/records/:id", deleteGlucometerReading);

export default router;
