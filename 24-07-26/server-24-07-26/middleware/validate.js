/**
 
 * Usage:
 *   router.post('/renewals', validate(renewalSchema), controller.create);
 *   router.get('/renewals', validate(querySchema, 'query'), controller.getAll);
 */
const validate = (schema, source = "body") => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false, // Return all errors, not just first
      stripUnknown: true, // Remove unknown fields
      allowUnknown: false,
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message.replace(/"/g, ""),
      }));

      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors,
      });
    }

    // Replace source with validated & sanitized values
    req[source] = value;
    next();
  };
};

module.exports = validate;
