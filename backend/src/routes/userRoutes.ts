import { Router } from "express";
import { UserController } from "../controllers/UserController";

const router = Router();

router.get("/", UserController.getUsers);
router.post("/seed", UserController.seedUsers);

export default router;
