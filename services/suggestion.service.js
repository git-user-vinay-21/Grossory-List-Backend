const suggestionModel = require("../models/suggestion.model");

const SUGGESTION_RETENTION_MS = 1000 * 60 * 60 * 24 * 30; // ~30 days
const getRetentionCutoff = () => new Date(Date.now() - SUGGESTION_RETENTION_MS);

module.exports.suggestionCreateSrv = async (data) => {
  return await suggestionModel.create(data);
};

module.exports.suggestionFetchOneSrv = async (
  productName,
  productUnit,
  productCategory,
  userId,
) => {
  return await suggestionModel.findOne({
    productName,
    productUnit,
    productCategory,
    userId,
    updatedAt: { $gte: getRetentionCutoff() },
  });
};

module.exports.suggestionFetchOneSrvWithID = async (id) => {
  return await suggestionModel.findById(id);
};

module.exports.suggestionsFetchSrv = async (userId) => {
  return await suggestionModel
    .find({ userId, updatedAt: { $gte: getRetentionCutoff() } })
    .sort({ updatedAt: -1 });
};

module.exports.suggestionUpdateSrv = async (id, data) => {
  return await suggestionModel.findByIdAndUpdate(id, data, { new: true });
};

module.exports.suggestionDeleteSrv = async (id) => {
  return await suggestionModel.findByIdAndDelete(id);
};

module.exports.suggestionsDeleteByMatchSrv = async (
  productName,
  productUnit,
  productCategory,
  userId,
) => {
  return await suggestionModel.deleteMany({
    productName,
    productUnit,
    productCategory,
    userId,
  });
};
