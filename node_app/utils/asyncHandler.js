// Express 4 does not catch errors from async handlers, and an uncaught one
// stops the whole process. This passes them to the error handler in app.js.
export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
