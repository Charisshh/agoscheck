const express = require("express");
const { getZones, patchAdvisory } = require("../controllers/zonesController");
const { requireZoneAdvisoryAccess } = require("../middleware/auth");

const router = express.Router();

router.get("/", getZones);
router.get("/staff-access", requireZoneAdvisoryAccess, (req, res) => {
  res.json({ authorized: true });
});
router.patch("/:zoneId/advisory", requireZoneAdvisoryAccess, patchAdvisory);

module.exports = router;
