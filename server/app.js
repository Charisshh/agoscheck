require("./config/env");

const cors = require("cors");
const express = require("express");
const { errorHandler, notFoundHandler } = require("./middleware/errorHandler");
const reportsRoutes = require("./routes/reports");
const zonesRoutes = require("./routes/zones");
const { ValidationError } = require("./utils/validation");

const app = express();
const allowedOrigins = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(",").map((origin) => origin.trim())
  : true;

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "16kb" }));
app.use("/api/zones", zonesRoutes);
app.use("/api/reports", reportsRoutes);
app.use(notFoundHandler);
app.use((error, req, res, next) => {
  if (error instanceof ValidationError || error.status === 404) {
    return res.status(error.status).json({ error: error.message });
  }
  return errorHandler(error, req, res, next);
});

module.exports = app;
