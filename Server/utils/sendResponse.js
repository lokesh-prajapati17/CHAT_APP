/**
 * Every successful response has the same shape: { success, message, data }.
 * The client's ApiServices unwraps `data` for callers.
 */
const sendResponse = (
  res,
  { statusCode = 200, message = "Success", data = null } = {},
) => res.status(statusCode).json({ success: true, message, data });

export default sendResponse;
