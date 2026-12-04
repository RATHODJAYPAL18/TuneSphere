
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ========================================
// AUTHENTICATION MIDDLEWARE
// ========================================

const protect = async (req, res, next) => {
  try {

    // Extract JWT from HTTP-only cookie
    const token = req.cookies?.tunesphere_token;

    // Check whether token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please log in."
      });
    }

    // Verify JWT signature and expiration
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      {
        algorithms: ["HS256"]
      }
    );

    // Validate decoded user ID
    if (
      typeof decoded.userId !== "string" ||
      !/^[a-fA-F0-9]{24}$/.test(decoded.userId)
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token"
      });
    }

    // Find authenticated user
    const user = await User.findById(decoded.userId)
      .select("-password");

    // Check whether user still exists
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account no longer exists"
      });
    }

    // Check account activation status
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Account is deactivated"
      });
    }

    // Attach authenticated user to request
    req.user = user;

    // Continue to the next middleware or route
    next();

  } catch (error) {

    // Handle expired JWT
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please log in again."
      });
    }

    // Handle invalid JWT
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token"
      });
    }

    console.error("Authentication error:", error.name);

    return res.status(500).json({
      success: false,
      message: "Authentication failed"
    });
  }
};

// ========================================
// ADMIN AUTHORIZATION MIDDLEWARE
// ========================================

const adminOnly = (req, res, next) => {

  // Check authentication
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required"
    });
  }

  // Check administrator permissions
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Admin privileges required."
    });
  }

  // Allow administrator access
  next();
};

module.exports = { protect, adminOnly };


