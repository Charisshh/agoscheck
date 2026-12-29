const { createClient } = require("@supabase/supabase-js");

let authClient;

function isStaffRole(role) {
  return role === "staff" || role === "admin";
}

function isStaffPasscode(passcode) {
  return typeof passcode === "string"
    && Boolean(process.env.STAFF_PASSCODE)
    && passcode === process.env.STAFF_PASSCODE;
}

function getAuthClient() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    const error = new Error("Supabase Auth is not configured.");
    error.code = "AUTH_CONFIG";
    throw error;
  }

  if (!authClient) {
    authClient = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_ANON_KEY,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
  }

  return authClient;
}

function requireStaff(req, res, next) {
  const staffPasscode = req.get("x-staff-passcode");
  if (staffPasscode !== undefined) {
    if (isStaffPasscode(staffPasscode)) {
      return next();
    }
    return res.status(403).json({ error: "Staff authorization is required." });
  }

  const authorization = req.get("authorization");
  const match = /^Bearer ([^\s]+)$/.exec(authorization || "");

  if (!match) {
    return res.status(401).json({ error: "Authentication is required." });
  }

  let authClient;
  try {
    authClient = getAuthClient();
  } catch (error) {
    if (error.code === "AUTH_CONFIG") {
      return res.status(503).json({ error: "Staff authentication is not configured." });
    }
    throw error;
  }

  authClient.auth.getUser(match[1])
    .then(({ data, error }) => {
      if (error || !data?.user) {
        return res.status(401).json({ error: "The session is invalid or expired." });
      }

      const role = data.user.app_metadata?.role;
      if (!isStaffRole(role)) {
        return res.status(403).json({ error: "Staff authorization is required." });
      }

      req.user = data.user;
      return next();
    })
    .catch((error) => {
      if (error.code === "AUTH_CONFIG") {
        return res.status(503).json({ error: "Staff authentication is not configured." });
      }
      console.error("Supabase token verification failed.", {
        name: error.name || "Error",
        code: error.code,
      });
      return res.status(401).json({ error: "The session could not be verified." });
    });
}

function requireZoneAdvisoryAccess(req, res, next) {
  const staffPasscode = req.get("x-staff-passcode");

  if (!process.env.STAFF_PASSCODE) {
    return res.status(503).json({ error: "Staff passcode is not configured." });
  }

  if (isStaffPasscode(staffPasscode)) {
    return next();
  }

  return res.status(401).json({ error: "Staff authorization is required." });
}

module.exports = {
  isStaffPasscode,
  isStaffRole,
  requireStaff,
  requireZoneAdvisoryAccess,
};
