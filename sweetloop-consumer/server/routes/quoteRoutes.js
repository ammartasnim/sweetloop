import { Router } from "express";
import { getQuote } from "../controllers/quoteController.js";

const router = Router();
router.post("/devis", getQuote);
export default router;
