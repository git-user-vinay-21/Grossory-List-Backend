const express = require("express");
const {
  createSuggestionController,
  getSuggestionsController,
  deleteSuggestionController,
  deleteSuggestionByMatchController,
} = require("../controllers/suggestion.controller");
const { authMiddleware } = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/", authMiddleware, createSuggestionController);
router.get("/", authMiddleware, getSuggestionsController);
router.delete("/match", authMiddleware, deleteSuggestionByMatchController);
router.delete("/:id", authMiddleware, deleteSuggestionController);

module.exports = router;
