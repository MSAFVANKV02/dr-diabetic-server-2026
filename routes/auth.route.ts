import { Router } from "express";
import { registerAsUserController } from "../controllers/auth/register.controller.js";
import { loginAsUserController, logoutController } from "../controllers/auth/loginAsUser.controller.js";
import { verifyToken } from "../middleware/authMiddleWare.js";
import { getCurrentUserController } from "../controllers/auth/currentUser.controller.js";

const router = Router();

router.post("/user/register", registerAsUserController);

router.post("/user/login", loginAsUserController);

router.get("/user/checking-auth", verifyToken, getCurrentUserController);

router.post("/user/logout", logoutController);


export default router;
