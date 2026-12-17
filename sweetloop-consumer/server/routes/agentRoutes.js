import { Router } from "express";
import { createAgentRecipe, getAgentIngredients, getAgentRecipes } from "../controllers/agentController.js";

const router = Router();
router.get("/agent/ingredients", getAgentIngredients);
router.get("/agent/recipes", getAgentRecipes);
router.post("/agent/recipes", createAgentRecipe);
export default router;
