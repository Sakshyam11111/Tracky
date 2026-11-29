const jwt = require("jsonwebtoken");
const { HttpError, wrap } = require("../utils/helpers");

module.exports = wrap(async (req, _res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) throw new HttpError(401, "Authentication required");
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).sub;
  } catch {
    throw new HttpError(401, "Session expired, please sign in again");
  }
  next();
});
