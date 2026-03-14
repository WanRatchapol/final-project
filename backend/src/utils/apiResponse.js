/**
 * Consistent API response shape across all endpoints. (Function 3.1)
 */

export const sendSuccess = (res, statusCode, data, message = 'Success') => {
  return res.status(statusCode).json({
    status: 'success',
    message,
    data,
  });
};

export const sendError = (res, statusCode, message) => {
  return res.status(statusCode).json({
    status: 'fail',
    message,
  });
};

export const sendPaginated = (res, statusCode, data, pagination) => {
  return res.status(statusCode).json({
    status: 'success',
    pagination,
    data,
  });
};
