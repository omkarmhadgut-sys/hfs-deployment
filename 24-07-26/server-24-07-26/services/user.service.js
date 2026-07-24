const { Op } = require("sequelize");
const { User } = require("../models");
const bcrypt = require("bcrypt");

const getUsers = async (
  { page = 1, limit = 10, search = "", role, status },
  currentUser
) => {
  const offset = (page - 1) * limit;

  const where = {};

  if (search) {
    where[Op.or] = [
      {
        full_name: {
          [Op.like]: `%${search}%`,
        },
      },
      {
        email: {
          [Op.like]: `%${search}%`,
        },
      },
      {
        user_id: {
          [Op.like]: `%${search}%`,
        },
      },
    ];
  }

  if (role) {
    where.role = role;
  }

  if (status !== undefined) {
    where.is_active = status;
  }

  const { rows, count } = await User.findAndCountAll({
    where,
    limit: Number(limit),
    offset,
    order: [["created_at", "DESC"]],
    attributes: {
      exclude: ["session_id"],
    },
  });

  return {
    users: rows,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      totalRecords: count,
      totalPages: Math.ceil(count / limit),
    },
  };
};

const getUserById = async (userId, currentUser) => {
  return await User.findByPk(userId, {
    attributes: {
      exclude: ["session_id"],
    },
  });
};

const createUser = async (payload, currentUser) => {
  const exists = await User.findByPk(payload.user_id);

  if (exists) {
    throw new Error("User already exists.");
  }

  const emailExists = await User.findOne({
    where: {
      email: payload.email,
    },
  });

  if (emailExists) {
    throw new Error("Email already exists.");
  }

  // Hash password
  const saltRounds = 10;
  const hashedPassword = await bcrypt.hash(payload.password, saltRounds);

  return await User.create({
    user_id: payload.user_id,
    full_name: payload.full_name,
    email: payload.email,
    password: hashedPassword,
    role: payload.role || "User",
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),

    // Future use if columns exist
    created_by: currentUser.user_id,
    updated_by: currentUser.user_id,
  });
};

const updateUser = async (userId, payload, currentUser) => {
  const user = await User.findByPk(userId);

  if (!user) {
    throw new Error("User not found.");
  }

  const emailExists = await User.findOne({
    where: {
      email: payload.email,
      user_id: {
        [Op.ne]: userId,
      },
    },
  });

  if (emailExists) {
    throw new Error("Email already exists.");
  }

  await user.update({
    full_name: payload.full_name,
    email: payload.email,
    role: payload.role,
    updated_at: new Date(),

    updated_by: currentUser.user_id,
  });

  return user;
};

const updateStatus = async (userId, isActive, currentUser) => {
  const user = await User.findByPk(userId);

  if (!user) {
    throw new Error("User not found.");
  }

  // Prevent logged-in user from deactivating themselves
  if (currentUser.user_id === userId && !isActive) {
    throw new Error("You cannot deactivate your own account.");
  }

  await user.update({
    is_active: isActive,
    updated_at: new Date(),

    updated_by: currentUser.user_id,
  });

  return user;
};

const getUserDropdown = async () => {
  const users = await User.findAll({
    where: {
      is_active: true,
    },
    attributes: ["user_id", "full_name"],
    order: [["full_name", "ASC"]],
  });

  return users.map((user) => ({
    value: user.user_id,
    label: user.full_name,
  }));
};

const changePassword = async ({
  currentUser,
  user_id,
  newPassword,
  currentPassword = "",
}) => {
  const user = await User.findByPk(user_id || currentUser.user_id);

  if (!user) {
    throw new Error("User not found.");
  }

  if (!user_id) {
    // Verify current password
    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isPasswordValid) {
      throw new Error("Current password is incorrect.");
    }
    // Prevent using the same password
    const isSamePassword = await bcrypt.compare(newPassword, user.password);

    if (isSamePassword) {
      throw new Error(
        "New password cannot be the same as the current password."
      );
    }
  } else if (currentUser.role !== "Admin") {
    throw new Error("You are not authorized to do this!");
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await user.update({
    password: hashedPassword,
    updated_at: new Date(),
    updated_by: currentUser.user_id,
  });

  return {
    message: "Password changed successfully.",
  };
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
