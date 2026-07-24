/**
 * Wraps async controller functions to catch errors automatically.
 * Eliminates the need for try-catch in every controller.
 *
 * Usage: router.get('/renewals', asyncHandler(renewalController.getAll));
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
