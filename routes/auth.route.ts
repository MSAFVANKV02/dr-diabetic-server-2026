import { Router } from "express";
import { registerAsUserController } from "../controllers/auth/register.controller";
import { loginAsUserController } from "../controllers/auth/loginAsUser.controller";
import { verifyToken } from "../middleware/authMiddleWare";
import { getCurrentUserController } from "../controllers/auth/currentUser.controller";

const router = Router();

router.post("/user/register", registerAsUserController);

router.post("/user/login", loginAsUserController);

router.get("/user/logged", verifyToken, getCurrentUserController);


export default router;
