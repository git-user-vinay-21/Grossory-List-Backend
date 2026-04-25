const mongoose = require("mongoose");

const SUGGESTION_TTL_SECONDS = 60 * 60 * 24 * 30; // ~30 days

const suggestionSchema = mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    productCategory: {
      type: String,
      required: true,
    },
    productName: {
      type: String,
      required: true,
    },
    productQuantity: {
      type: Number,
      required: true,
    },
    productUnit: {
      type: String,
      required: true,
    },
    productImage: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

// Auto-delete suggestions after ~30 days of inactivity (based on `updatedAt`).
// Note: MongoDB TTL monitor runs periodically (not exact to the second).
suggestionSchema.index({ updatedAt: 1 }, { expireAfterSeconds: SUGGESTION_TTL_SECONDS });

const suggestionModel = mongoose.model("Suggestion", suggestionSchema);

module.exports = suggestionModel;
