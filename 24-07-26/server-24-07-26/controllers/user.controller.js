const asyncHandler = require("../middleware/asyncHandler");
const userService = require("../services/user.service");

const getUsers = asyncHandler(async (req, res) => {
  const result = await userService.getUsers(req.query, req.user);

  return res.status(200).json({
    success: true,
    message: "Users fetched successfully.",
    data: result.users,
    pagination: result.pagination,
  });
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id, req.user);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "User fetched successfully.",
    data: user,
  });
});

const createUser = asyncHandler(async (req, res) => {
  const user = await userService.createUser(
    {
      ...req.body,
      created_by: req.user?.user_id,
    },
    req.user
  );

  return res.status(201).json({
    success: true,
    message: "User created successfully.",
    data: user,
  });
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.updateUser(
    req.params.id,
    {
      ...req.body,
      updated_by: req.user?.user_id,
    },
    req.user
  );

  return res.status(200).json({
    success: true,
    message: "User updated successfully.",
    data: user,
  });
});

const updateStatus = asyncHandler(async (req, res) => {
  const { is_active } = req.body;

  const user = await userService.updateStatus(
    req.params.id,
    is_active,
    req.user
  );

  return res.status(200).json({
    success: true,
    message: `User ${is_active ? "activated" : "deactivated"} successfully.`,
    data: user,
  });
});

const getUserDropdown = asyncHandler(async (req, res) => {
  const users = await userService.getUserDropdown();

  return res.status(200).json({
    success: true,
    data: users,
  });
});

const changePassword = async (req, res) => {
  try {
    const { user_id, currentPassword, newPassword } = req.body;

    const result = await userService.changePassword({
      currentUser: req.user,
      user_id,
      currentPassword,
      newPassword,
    });

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  updateStatus,
  getUserDropdown,
  changePassword,
};
