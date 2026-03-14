/**
 * Wraps async route handlers to forward errors to Express error middleware.
 * Eliminates the need for try/catch in every controller (Function 3.4).
 *
 * @param {Function} fn - Async controller function
 * @returns {Function} Express middleware
 */
const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default catchAsync;
