const productModel = require("../models/product.model");

module.exports.productCreateSrv = async (data) => {
  return await productModel.create(data);
};

module.exports.productFetchOneSrv = async (productName, userId) => {
  return await productModel.findOne({ productName, userId });
};

module.exports.productFetchOneSrvWithID = async (id, userId) => {
  return await productModel.findOne({ _id: id, userId });
};

module.exports.productsFetchSrv = async (userId) => {
  return await productModel.find({ userId });
};

module.exports.productUpdateSrv = async (id, userId, data) => {
  return await productModel.findOneAndUpdate({ _id: id, userId }, data, {
    new: true,
  });
};

module.exports.productDeleteSrv = async (id, userId) => {
  return await productModel.findOneAndDelete({ _id: id, userId });
};
