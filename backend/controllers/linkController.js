const Link = require("../models/Link");
const Visit = require("../models/Visit");
const { newCode, isId, cleanUrl, HttpError, wrap } = require("../utils/helpers");

async function ownLink(req) {
  if (!isId(req.params.id)) throw new HttpError(400, "Invalid link id");
  const link = await Link.findOne({ _id: req.params.id, owner: req.userId });
  if (!link) throw new HttpError(404, "Link not found");
  return link;
}

const shape = (l, stats = {}) => ({
  id: l.id, code: l.code, name: l.name, destinationUrl: l.destinationUrl,
  active: l.active, createdAt: l.createdAt,
  visits: stats.visits || 0, uniqueVisitors: stats.unique || 0,
});

exports.list = wrap(async (req, res) => {
  const links = await Link.find({ owner: req.userId }).sort({ createdAt: -1 });
  const stats = await Visit.aggregate([
    { $match: { link: { $in: links.map((l) => l._id) } } },
    { $group: { _id: { link: "$link", ip: "$ipHash" }, n: { $sum: 1 } } },
    { $group: { _id: "$_id.link", visits: { $sum: "$n" }, unique: { $sum: 1 } } },
  ]);
  const byId = Object.fromEntries(stats.map((s) => [String(s._id), s]));
  res.json({ status: "success", links: links.map((l) => shape(l, byId[l.id])) });
});

exports.create = wrap(async (req, res) => {
  const name = String(req.body.name || "").trim();
  if (!name || name.length > 80) throw new HttpError(400, "Name is required (max 80 characters)");
  const destinationUrl = cleanUrl(req.body.destinationUrl);
  if (destinationUrl === null) throw new HttpError(400, "Destination must be a valid http(s) URL");
  const link = await Link.create({ owner: req.userId, code: newCode(), name, destinationUrl });
  res.status(201).json({ status: "success", link: shape(link) });
});

exports.update = wrap(async (req, res) => {
  const link = await ownLink(req);
  if (req.body.name !== undefined) {
    const name = String(req.body.name).trim();
    if (!name || name.length > 80) throw new HttpError(400, "Name is required (max 80 characters)");
    link.name = name;
  }
  if (req.body.destinationUrl !== undefined) {
    const url = cleanUrl(req.body.destinationUrl);
    if (url === null) throw new HttpError(400, "Destination must be a valid http(s) URL");
    link.destinationUrl = url;
  }
  if (typeof req.body.active === "boolean") link.active = req.body.active;
  await link.save();
  res.json({ status: "success", link: shape(link) });
});

exports.remove = wrap(async (req, res) => {
  const link = await ownLink(req);
  await Visit.deleteMany({ link: link._id });
  await link.deleteOne();
  res.json({ status: "success" });
});
