const Joi = require('joi');

const createUserSchema = Joi.object({
  user_id: Joi.string().required().max(200),
  full_name: Joi.string().required().max(400),
  email: Joi.string().email().required().max(510),
  department: Joi.string().allow(null, '').max(200),
  designation: Joi.string().allow(null, '').max(200),
  is_admin: Joi.boolean().default(false),
});

const updateUserSchema = Joi.object({
  full_name: Joi.string().max(400),
  email: Joi.string().email().max(510),
  department: Joi.string().allow(null, '').max(200),
  designation: Joi.string().allow(null, '').max(200),
  is_admin: Joi.boolean(),
  is_active: Joi.boolean(),
}).min(1);

module.exports = { createUserSchema, updateUserSchema };
