const mongoose = require("mongoose");

// Privacy: raw IP addresses are never stored. `ipHash` is a keyed HMAC, enough to
// count unique visitors but not to recover the address.
const visitSchema = new mongoose.Schema({
  link: { type: mongoose.Schema.Types.ObjectId, ref: "Link", required: true },
  ipHash: { type: String, required: true },
  userAgent: { type: String, default: "", maxlength: 300 },
  country: { type: String, default: null },
  consentedAt: { type: Date, required: true },
}, { timestamps: true });

visitSchema.index({ link: 1, createdAt: -1 });

const retentionDays = Number(process.env.RETENTION_DAYS || 0);
if (retentionDays > 0) {
  visitSchema.index({ createdAt: 1 }, { expireAfterSeconds: retentionDays * 86400 });
}

module.exports = mongoose.model("Visit", visitSchema);
