const Link = require("../models/Link");
const Visit = require("../models/Visit");
const { hashIp, countryFromHeaders, HttpError, wrap } = require("../utils/helpers");

const activeLink = async (code) => {
  const link = await Link.findOne({ code: String(code), active: true });
  if (!link) throw new HttpError(404, "This link is not available");
  return link;
};

// Nothing is recorded here — this only lets the consent page describe what will happen.
exports.info = wrap(async (req, res) => {
  const link = await activeLink(req.params.code);
  res.json({
    status: "success",
    name: link.name,
    destinationHost: link.destinationUrl ? new URL(link.destinationUrl).host : null,
    retentionDays: Number(process.env.RETENTION_DAYS || 0),
  });
});

// A visit is recorded ONLY after an explicit affirmative consent.
exports.consent = wrap(async (req, res) => {
  if (req.body.consent !== true) throw new HttpError(400, "Consent is required to continue");
  const link = await activeLink(req.params.code);
  await Visit.create({
    link: link._id,
    ipHash: hashIp(req.ip),
    userAgent: String(req.headers["user-agent"] || "").slice(0, 300),
    country: countryFromHeaders(req),
    consentedAt: new Date(),
  });
  res.status(201).json({ status: "success", destinationUrl: link.destinationUrl || null });
});
