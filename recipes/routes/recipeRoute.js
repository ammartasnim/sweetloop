const express = require("express");
const router = express.Router();
const controller = require("../controllers/recipeController");

router.get("/", controller.list);
router.get("/:id", controller.getOne);
router.post("/", controller.add);

module.exports = router;