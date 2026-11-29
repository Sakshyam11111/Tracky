const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { HttpError, wrap } = require("../utils/helpers");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const sign = (user) =>
  jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
const publicUser = (u) => ({ id: u.id, email: u.email });

// Pre-computed hash so failed logins for unknown emails take similar time.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

exports.register = wrap(async (req, res) => {
  if (process.env.ALLOW_REGISTRATION === "false") throw new HttpError(403, "Registration is closed");
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  if (!EMAIL_RE.test(email)) throw new HttpError(400, "Enter a valid email address");
  if (password.length < 8 || password.length > 128) throw new HttpError(400, "Password must be 8–128 characters");
  if (await User.exists({ email })) throw new HttpError(409, "An account with this email already exists");
  const user = await User.create({ email, passwordHash: await bcrypt.hash(password, 12) });
  res.status(201).json({ status: "success", token: sign(user), user: publicUser(user) });
});

exports.login = wrap(async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const user = await User.findOne({ email });
  const ok = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
  if (!user || !ok) throw new HttpError(401, "Invalid email or password");
  res.json({ status: "success", token: sign(user), user: publicUser(user) });
});

exports.me = wrap(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw new HttpError(401, "Account no longer exists");
  res.json({ status: "success", user: publicUser(user) });
});
