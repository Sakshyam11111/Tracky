const crypto = require("crypto");
const mongoose = require("mongoose");

const newCode = () => crypto.randomBytes(6).toString("base64url");

const hashIp = (ip) =>
  crypto.createHmac("sha256", process.env.IP_HASH_SECRET || process.env.JWT_SECRET)
    .update(String(ip || "unknown")).digest("hex");

const isId = (v) => mongoose.Types.ObjectId.isValid(v);

// Accept only absolute http(s) URLs. Returns normalized URL, "" for empty, or null if invalid.
function cleanUrl(value) {
  const v = String(value || "").trim();
  if (!v) return "";
  try {
    const u = new URL(v);
    return ["http:", "https:"].includes(u.protocol) ? u.toString() : null;
  } catch { return null; }
}

const countryFromHeaders = (req) => {
  const c = String(req.headers["cf-ipcountry"] || req.headers["x-vercel-ip-country"] || "").toUpperCase();
  return /^[A-Z]{2}$/.test(c) && c !== "XX" && c !== "T1" ? c : null;
};

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = { newCode, hashIp, isId, cleanUrl, countryFromHeaders, HttpError, wrap };
