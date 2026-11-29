const mongoose = require("mongoose");
const Link = require("../models/Link");
const Visit = require("../models/Visit");
const { isId, HttpError, wrap } = require("../utils/helpers");

const DAYS = 14;

exports.overview = wrap(async (req, res) => {
  const links = await Link.find({ owner: req.userId }).select("_id name active");
  const ids = links.map((l) => l._id);
  const match = { link: { $in: ids } };

  const since = new Date(); since.setUTCHours(0, 0, 0, 0); since.setUTCDate(since.getUTCDate() - (DAYS - 1));

  const [totals, series, countries] = await Promise.all([
    Visit.aggregate([{ $match: match }, { $group: { _id: null, visits: { $sum: 1 }, ips: { $addToSet: "$ipHash" } } }]),
    Visit.aggregate([
      { $match: { ...match, createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, n: { $sum: 1 } } },
    ]),
    Visit.distinct("country", { ...match, country: { $ne: null } }),
  ]);

  const counts = Object.fromEntries(series.map((s) => [s._id, s.n]));
  const daily = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(since); d.setUTCDate(since.getUTCDate() + i);
    const key = d.toISOString().slice(0, 10);
    return { date: key, visits: counts[key] || 0 };
  });

  res.json({
    status: "success",
    totalLinks: links.length,
    activeLinks: links.filter((l) => l.active).length,
    totalVisits: totals[0]?.visits || 0,
    uniqueVisitors: totals[0]?.ips.length || 0,
    countries: countries.length,
    daily,
  });
});

exports.visits = wrap(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 25));

  let linkIds;
  if (req.query.link) {
    if (!isId(req.query.link)) throw new HttpError(400, "Invalid link id");
    const link = await Link.findOne({ _id: req.query.link, owner: req.userId }).select("_id");
    if (!link) throw new HttpError(404, "Link not found");
    linkIds = [link._id];
  } else {
    linkIds = (await Link.find({ owner: req.userId }).select("_id")).map((l) => l._id);
  }

  const filter = { link: { $in: linkIds } };
  const [total, rows] = await Promise.all([
    Visit.countDocuments(filter),
    Visit.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate("link", "name code"),
  ]);

  res.json({
    status: "success", page, limit, total, pages: Math.max(1, Math.ceil(total / limit)),
    visits: rows.map((v) => ({
      id: v.id,
      visitorId: v.ipHash.slice(0, 8),
      userAgent: v.userAgent,
      country: v.country,
      consentedAt: v.consentedAt,
      link: v.link ? { id: v.link.id, name: v.link.name, code: v.link.code } : null,
    })),
  });
});
