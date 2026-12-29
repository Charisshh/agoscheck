const zonesModel = require("../models/zonesModel");
const {
  NotFoundError,
  ValidationError,
  validateAdvisoryParams,
} = require("../utils/validation");

async function getZones(req, res, next) {
  try {
    const zones = await zonesModel.listZones();
    return res.json({ zones });
  } catch (error) {
    return next(error);
  }
}

async function patchAdvisory(req, res, next) {
  try {
    const advisory = await zonesModel.updateAdvisory(
      validateAdvisoryParams(req.params, req.body),
    );
    if (!advisory) {
      throw new NotFoundError("The requested zone does not exist.");
    }
    return res.json({ advisory });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getZones, patchAdvisory };
