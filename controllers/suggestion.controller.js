const {
  suggestionCreateSrv,
  suggestionFetchOneSrv,
  suggestionFetchOneSrvWithID,
  suggestionsFetchSrv,
  suggestionUpdateSrv,
  suggestionDeleteSrv,
  suggestionsDeleteByMatchSrv,
} = require("../services/suggestion.service");

module.exports.createSuggestionController = async (req, res, next) => {
  try {
    const userId = req.userId;
    req.body.userId = userId;

    const isExist = await suggestionFetchOneSrv(
      req.body.productName,
      req.body.productUnit,
      req.body.productCategory,
      userId,
    );

    if (isExist) {
      const mergedQuantity =
        Number(isExist.productQuantity || 0) +
        Number(req.body.productQuantity || 0);

      const db_res = await suggestionUpdateSrv(isExist._id, {
        ...isExist.toObject(),
        ...req.body,
        productQuantity: mergedQuantity,
      });

      return res.status(200).json({
        message: "suggestion updated successfully",
        success: true,
        suggestion: db_res,
      });
    }

    const db_res = await suggestionCreateSrv(req.body);
    return res.status(201).json({
      message: "suggestion added successfully",
      success: true,
      suggestion: db_res,
    });
  } catch (error) {
    next(error);
  }
};

module.exports.getSuggestionsController = async (req, res, next) => {
  try {
    const db_res = await suggestionsFetchSrv(req.userId);
    return res.status(200).json({
      message: "suggestions fetched successfully",
      success: true,
      list: db_res,
    });
  } catch (error) {
    next(error);
  }
};

module.exports.deleteSuggestionController = async (req, res, next) => {
  try {
    const suggestion = await suggestionFetchOneSrvWithID(req.params.id);
    if (!suggestion || String(suggestion.userId) !== String(req.userId)) {
      throw new Error("suggestion not found");
    }

    await suggestionDeleteSrv(req.params.id);
    return res.status(200).json({
      message: "suggestion deleted successfully",
      success: true,
    });
  } catch (error) {
    next(error);
  }
};

module.exports.deleteSuggestionByMatchController = async (req, res, next) => {
  try {
    const { productName, productUnit, productCategory } = req.body;

    await suggestionsDeleteByMatchSrv(
      productName,
      productUnit,
      productCategory,
      req.userId,
    );

    return res.status(200).json({
      message: "suggestions deleted successfully",
      success: true,
    });
  } catch (error) {
    next(error);
  }
};
