const userModel = require("../models/user.model");

const escapeRegExp = (value) => {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

module.exports.userCreateSrv = async (data) => {
  return await userModel.create(data);
};

module.exports.userFetchOneSrv = async (email) => {
  const normalized = String(email || "").trim();
  if (!normalized) return null;

  return await userModel
    .findOne({ email: new RegExp(`^${escapeRegExp(normalized)}$`, "i") })
    .select("+password");
};

module.exports.userFetchOneSrvWithID = async (id) => {
  return await userModel.findById(id);
};

module.exports.userFetchOneSrvWithIDWithPassword = async (id) => {
  return await userModel.findById(id).select("+password");
};

module.exports.usersFetchSrv = async () => {
  return await userModel.find();
};

module.exports.userUpdateSrv = async (id, data) => {
  return await userModel.findByIdAndUpdate(id, data, { new: true });
};

module.exports.userDeleteSrv = async (id) => {
  return await userModel.findByIdAndDelete(id);
};
