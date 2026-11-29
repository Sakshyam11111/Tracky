const mongoose = require("mongoose");

const linkSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  destinationUrl: { type: String, default: "", trim: true, maxlength: 2048 },
  active: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model("Link", linkSchema);
