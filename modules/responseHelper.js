// ============================================================
// modules/responseHelper.js
// PURPOSE: Sends consistent JSON responses with proper HTTP status codes
// This keeps response formatting the same across all routes
// ============================================================

// ─────────────────────────────────────────────
// sendSuccess(res, data, statusCode)
// Sends a successful JSON response
// Default status: 200 OK
// ─────────────────────────────────────────────
function sendSuccess(res, data, statusCode = 200) {
  // Set HTTP status code (200, 201, etc.)
  res.statusCode = statusCode;

  // Tell client we are sending JSON data
  res.setHeader('Content-Type', 'application/json');

  // Allow requests from any origin (CORS header)
  res.setHeader('Access-Control-Allow-Origin', '*');

  // Build standard success response object
  const response = {
    success   : true,
    timestamp : new Date().toISOString(),
    data      : data
  };

  // Convert JS object to JSON string and send
  res.end(JSON.stringify(response, null, 2));
}

// ─────────────────────────────────────────────
// sendError(res, message, statusCode)
// Sends an error JSON response
// Default status: 400 Bad Request
// ─────────────────────────────────────────────
function sendError(res, message, statusCode = 400) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');

  // Build standard error response object
  const response = {
    success   : false,
    timestamp : new Date().toISOString(),
    error     : message
  };

  res.end(JSON.stringify(response, null, 2));
}

// ─────────────────────────────────────────────
// sendNotFound(res, message)
// Sends a 404 Not Found response
// ─────────────────────────────────────────────
function sendNotFound(res, message = 'Resource not found') {
  sendError(res, message, 404);
}

// ─────────────────────────────────────────────
// sendCreated(res, data)
// Sends a 201 Created response (for POST requests)
// ─────────────────────────────────────────────
function sendCreated(res, data) {
  sendSuccess(res, data, 201);
}

// ─────────────────────────────────────────────
// sendText(res, text)
// Sends plain text response (used for /logs route)
// ─────────────────────────────────────────────
function sendText(res, text) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain');
  res.end(text);
}

// Export all response functions
module.exports = { sendSuccess, sendError, sendNotFound, sendCreated, sendText };
