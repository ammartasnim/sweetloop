import { Router } from "express";
import { getMenu, getRecipe } from "../controllers/menuController.js";

const router = Router();
router.get("/menu", getMenu);
router.get("/recipes/:id", getRecipe);
export default router;
