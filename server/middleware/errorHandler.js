function notFoundHandler(req, res) {
  res.status(404).json({ error: "The requested API route was not found." });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must contain valid JSON." });
  }

  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large." });
  }

  if (error.code === "DATABASE_CONFIG") {
    return res.status(503).json({ error: "The database is not configured." });
  }

  console.error("API request failed.", error.stack || error);
  return res.status(500).json({ error: "An unexpected server error occurred." });
}

module.exports = { notFoundHandler, errorHandler };
