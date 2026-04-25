const {
  userFetchOneSrv,
  userCreateSrv,
  usersFetchSrv,
  userFetchOneSrvWithID,
  userFetchOneSrvWithIDWithPassword,
  userUpdateSrv,
} = require("../services/user.service");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

module.exports.registerUser = async (req, res, next) => {
  try {
    const { name, username, email, phone, password, state, image } = req.body;

    const normalizedEmail = String(email || "").trim().toLowerCase();
    if (!normalizedEmail) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required" });
    }

    const exist = await userFetchOneSrv(normalizedEmail);
    if (exist) {
      // bad request status 400
      return res.status(400).json({ success: false, message: "This Email is already associated with another User" });
    }
    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(password, salt);

    const db_res = await userCreateSrv({
      name,
      username,
      email: normalizedEmail,
      phone,
      password: hashPassword,
      state,
      image: image || "",
    });

    res.status(201).json({
      message: "user created successfully",
      success: true,
      created_user: db_res,
    });
  } catch (err) {
    next(err);
  }
};

module.exports.loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email || "").trim().toLowerCase();
    
    // 1. User check kara
    const db_user = await userFetchOneSrv(normalizedEmail);
    if (!db_user) {
      // return res.status(401) mhanje error throw honar nahi, direct response jail
      return res.status(401).json({ success: false, message: "Invalid credentials!" });
    }

    // 2. Password check kara
    const match = await bcrypt.compare(password, db_user.password);
    if (!match) {
      return res.status(401).json({ success: false, message: "Invalid credentials!" });
    }

    // 3. Token generate kara
    const token = jwt.sign({ id: db_user._id }, process.env.PrivateKey);
    
    res.status(200).json({
      message: "login successfull",
      success: true,
      token: token,
    });
  } catch (err) {
    next(err);
  }
};

module.exports.fetchUsers = async (req, res, next) => {
  try {
    const userlist = await usersFetchSrv();
    if (userlist.length == 0) {
      return res.status(404).json({ success: false, message: "Users not Found" });
    }
    res.status(200).json({
      message: "Users Found",
      success: true,
      users: userlist,
    });
  } catch (err) {
    next(err);
  }
};

// get user profile using token
module.exports.getUserProfile = async (req, res, next) => {
  try {
    const db_user = await userFetchOneSrvWithID(req.userId);
    if (!db_user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      message: "User profile fetched successfully",
      success: true,
      data: db_user,
    });
  } catch (err) {
    next(err);
  }
};

module.exports.updateUserProfile = async (req, res, next) => {
  try {
    const allowed = [
      "name",
      "username",
      "email",
      "phone",
      "state",
      "image",
      "bio",
      "active",
    ];

    const update = {};
    allowed.forEach((key) => {
      if (Object.prototype.hasOwnProperty.call(req.body, key)) {
        update[key] = req.body[key];
      }
    });

    if (Object.prototype.hasOwnProperty.call(update, "email")) {
      update.email = String(update.email || "").trim().toLowerCase();
    }

    const db_res = await userUpdateSrv(req.userId, update);
    if (!db_res) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      message: "Profile updated successfully",
      success: true,
      data: db_res,
    });
  } catch (err) {
    // Duplicate key handling (email/username unique)
    if (err?.code === 11000) {
      const key = Object.keys(err.keyValue || {})[0] || "field";
      return res.status(400).json({
        success: false,
        message: `${key} already exists`,
      });
    }
    next(err);
  }
};

module.exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "currentPassword and newPassword are required",
      });
    }

    if (String(newPassword).length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const db_user = await userFetchOneSrvWithIDWithPassword(req.userId);
    if (!db_user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const match = await bcrypt.compare(currentPassword, db_user.password);
    if (!match) {
      return res
        .status(401)
        .json({ success: false, message: "Current password is incorrect" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(newPassword, salt);

    await userUpdateSrv(req.userId, { password: hashPassword });

    res.status(200).json({
      message: "Password changed successfully",
      success: true,
    });
  } catch (err) {
    next(err);
  }
};


// const {
//   userFetchOneSrv,
//   userCreateSrv,
//   usersFetchSrv,
//   userFetchOneSrvWithID,
// } = require("../services/user.service");
// const bcrypt = require("bcrypt");
// const jwt = require("jsonwebtoken");

// module.exports.registerUser = async (req, res, next) => {
//   try {
//     const { name, email, phone, password } = req.body;

//     const exist = await userFetchOneSrv(email);
//     if (exist) {
//       throw new Error("This Email is already associated with another User");
//     }
//     const salt = await bcrypt.genSalt(10);
//     const hashPassword = await bcrypt.hash(password, salt);

//     const db_res = await userCreateSrv({
//       name,
//       email,
//       phone,
//       password: hashPassword,
//     });

//     res.status(201).json({
//       message: "user created successfully",
//       success: true,
//       created_user: db_res,
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// module.exports.loginUser = async (req, res, next) => {
//   try {
//     const { email, password } = req.body;
//     const db_user = await userFetchOneSrv(email);
//     if (!db_user) {
//       throw new Error("invalid credentials!");
//     }
//     const match = await bcrypt.compare(password, db_user.password);
//     if (!match) {
//       throw new Error("invalid credentials!");
//     }
//     const token = jwt.sign({ id: db_user._id }, process.env.PrivateKey);
//     res.status(200).json({
//       message: "login successfull",
//       success: true,
//       token: token,
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// module.exports.fetchUsers = async (req, res, next) => {
//   try {
//     const userlist = await usersFetchSrv();
//     if (userlist.length == 0) {
//       throw new Error("Users not Found");
//     }
//     res.status(200).json({
//       message: "Users Found",
//       success: true,
//       users: userlist,
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// // get user profile using token
// module.exports.getUserProfile = async (req, res, next) => {
//   try {
//     const db_user = await userFetchOneSrvWithID(req.userId);
//     if (!db_user) {
//       throw new Error("User not found");
//     }

//     res.status(200).json({
//       message: "User profile fetched successfully",
//       user: db_user,
//     });
//   } catch (err) {
//     next(err);
//   }
// };
