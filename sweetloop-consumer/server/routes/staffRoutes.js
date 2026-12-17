import { Router } from "express";
import { getStaffAvailability } from "../controllers/staffController.js";

const router = Router();
router.get("/staff/availability", getStaffAvailability);
export default router;
