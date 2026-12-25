
const express = require("express");

const {
  register,
  login,
} = require("../controllers/authController");

const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

const router = express.Router();

// User registration
router.post("/register", register);

// User login
router.post("/login", login);

// Current authenticated user
router.get("/me", authenticateToken, (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      id: req.user.userId,
      role: req.user.role,
    },
  });
});

// Admin-only test route
router.get(
  "/admin-test",
  authenticateToken,
  authorizeRoles("admin"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Admin access granted",
    });
  }
);

module.exports = router;
