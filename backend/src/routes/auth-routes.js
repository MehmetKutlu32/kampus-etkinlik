import { Router } from "express";
import { login, register } from "../controllers/auth-controller.js";

const router = Router();

// app.js'te "/auth" öneki verildi: /register aslında /auth/register
router.post("/register", register);
router.post("/login", login);

export default router;
