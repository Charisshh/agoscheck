const express = require("express");
const { getReports, getStaffReports, postReport, patchReportStatus } = require("../controllers/reportsController");
const { requireStaff } = require("../middleware/auth");

const router = express.Router();

router.get("/", getReports);
router.post("/", postReport);
router.get("/staff", requireStaff, getStaffReports);
router.patch("/:reportId/status", requireStaff, patchReportStatus);

module.exports = router;
