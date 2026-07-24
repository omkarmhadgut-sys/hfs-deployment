const express = require("express");
const router = express.Router();

const userController = require("../controllers/user.controller");
const { authenticate } = require("../middleware/auth");

// Every route requires authentication
router.use(authenticate);

// Dropdown
router.get("/dropdown", userController.getUserDropdown);

// List Users
router.get("/", userController.getUsers);

// Get User by ID
router.get("/:id", userController.getUserById);

// Create User
router.post("/", userController.createUser);

// Update User
router.put("/:id", userController.updateUser);

// Activate / Deactivate User
router.patch("/:id/status", userController.updateStatus);

// Change Password
router.patch("/change-password", userController.changePassword);

module.exports = router;
