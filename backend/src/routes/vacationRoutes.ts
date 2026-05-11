import { Router } from "express";
import { VacationController } from "../controllers/VacationController";

const router = Router();

router.post("/", VacationController.submitRequest);
router.get("/", VacationController.getRequests);
router.patch("/:id", VacationController.updateStatus);

export default router;
