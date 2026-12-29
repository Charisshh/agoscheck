const reportsModel = require("../models/reportsModel");
const { triageReport } = require("../services/triageService");
const {
  NotFoundError,
  validateNewReport,
  validateReportFilters,
  validateReportStatusParams,
} = require("../utils/validation");

async function getReports(req, res, next) {
  try {
    const filters = validateReportFilters(req.query);
    const result = await reportsModel.listReports(filters);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function postReport(req, res, next) {
  try {
    const reportInput = validateNewReport(req.body);
    const triage = await triageReport(reportInput);
    const report = await reportsModel.createReport({
      ...reportInput,
      ...triage,
    });

    if (!report) {
      throw new NotFoundError("The requested zone does not exist.");
    }
    return res.status(201).json({ report });
  } catch (error) {
    return next(error);
  }
}

async function getStaffReports(req, res, next) {
  try {
    const filters = validateReportFilters(req.query);
    const reports = await reportsModel.listStaffReports(filters);
    return res.json({ reports, pagination: { limit: filters.limit, offset: filters.offset } });
  } catch (error) {
    return next(error);
  }
}

async function patchReportStatus(req, res, next) {
  try {
    const report = await reportsModel.updateReportStatus(
      validateReportStatusParams(req.params, req.body),
    );
    if (!report) {
      throw new NotFoundError("The requested report does not exist.");
    }
    return res.json({ report });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getReports, getStaffReports, postReport, patchReportStatus };
