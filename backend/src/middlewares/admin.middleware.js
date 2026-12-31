// An account counts as an admin when its role says so, or when its email is
// listed in ADMIN_EMAILS. The email list lets the owner grant admin without a
// database edit; the role field is for anything granted inside the app.
const isAdminUser = (user) => {
  if (!user) return false;
  if (user.role === "admin") return true;

  const listed = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);

  return Boolean(user.email) && listed.includes(String(user.email).toLowerCase());
};

const adminOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: "Please sign in first." });
  }

  if (!isAdminUser(req.user)) {
    return res.status(403).json({
      success: false,
      message: "This area is for administrators only.",
    });
  }

  next();
};

module.exports = { adminOnly, isAdminUser };
