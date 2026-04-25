const express = require("express");
const {
  registerUser,
  loginUser,
  fetchUsers,
  getUserProfile,
  updateUserProfile,
  changePassword,
} = require("../controllers/user.controller");
const { authMiddleware } = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/profile", authMiddleware, getUserProfile);
router.put("/profile", authMiddleware, updateUserProfile);
router.put("/password", authMiddleware, changePassword);
// router.get("/", fetchUsers);

module.exports = router;
