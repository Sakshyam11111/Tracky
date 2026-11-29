const express = require("express");
const rateLimit = require("express-rate-limit");
const auth = require("../middleware/auth");
const a = require("../controllers/authController");
const l = require("../controllers/linkController");
const p = require("../controllers/publicController");
const s = require("../controllers/analyticsController");

const limiter = (limit) => rateLimit({ windowMs: 15 * 60 * 1000, limit, standardHeaders: true, legacyHeaders: false,
  message: { status: "error", message: "Too many requests, try again later" } });

const router = express.Router();

router.post("/auth/register", limiter(20), a.register);
router.post("/auth/login", limiter(20), a.login);
router.get("/auth/me", auth, a.me);

router.get("/public/links/:code", limiter(200), p.info);
router.post("/public/links/:code/consent", limiter(60), p.consent);

router.get("/links", auth, l.list);
router.post("/links", auth, l.create);
router.patch("/links/:id", auth, l.update);
router.delete("/links/:id", auth, l.remove);

router.get("/analytics/overview", auth, s.overview);
router.get("/analytics/visits", auth, s.visits);

module.exports = router;
