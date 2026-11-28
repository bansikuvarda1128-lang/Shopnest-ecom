const express = require("express");

const router = express.Router();

const {
    registerUser,
    loginUser,
    getUsers
} = require("../controller/authController");

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

// DEBUG
console.log("registerUser:", typeof registerUser);
console.log("loginUser:", typeof loginUser);
console.log("getUsers:", typeof getUsers);
console.log("protect:", typeof protect);
console.log("admin:", typeof admin);

router.post("/register", registerUser);

router.post("/login", loginUser);

router.get("/users", protect, admin, getUsers);

module.exports = router;