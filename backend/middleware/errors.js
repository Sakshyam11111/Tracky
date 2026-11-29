const notFound = (_req, res) => res.status(404).json({ status: "error", message: "Not found" });

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, _req, res, _next) => {
  if (err.code === 11000) return res.status(409).json({ status: "error", message: "Already exists" });
  if (err.name === "ValidationError") return res.status(400).json({ status: "error", message: err.message });
  if (err.type === "entity.parse.failed") return res.status(400).json({ status: "error", message: "Invalid JSON" });
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ status: "error", message: status === 500 ? "Server error" : err.message });
};

module.exports = { notFound, errorHandler };
