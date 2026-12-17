import { Router } from "express";
import { getOrderById, placeOrder } from "../controllers/orderController.js";

const router = Router();
router.post("/orders", placeOrder);
router.get("/orders/:id", getOrderById);
export default router;
