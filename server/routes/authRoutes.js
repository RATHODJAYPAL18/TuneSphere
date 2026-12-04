const express = require("express");
const { body, validationResult } = require("express-validator");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");

// ========================================
// USER REGISTRATION
// POST /api/auth/register
// ========================================

router.post(
  "/register",

  [
    body("name")
      .isString()
      .bail()
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage("Name must contain 2 to 50 characters"),

    body("email")
      .isString()
      .bail()
      .trim()
      .isEmail()
      .withMessage("Please enter a valid email")
      .bail()
      .toLowerCase(),

    body("password")
      .isString()
      .bail()
      .isLength({ min: 8 })
      .withMessage("Password must contain at least 8 characters")
      .bail()
      .custom((value) => {
        if (Buffer.byteLength(value, "utf8") > 72) {
          throw new Error("Password must not exceed 72 bytes");
        }

        return true;
      })
  ],

  async (req, res) => {
    try {

      // Validate registration input
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array().map((error) => ({
            field: error.path,
            message: error.msg
          }))
        });
      }

      const { name, email, password } = req.body;

      // Check whether the email already exists
      const existingUser = await User.findOne({ email });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "Email is already registered"
        });
      }

      // Create a normal user account
      const user = await User.create({
        name,
        email,
        password,
        role: "user"
      });

      // Return safe user information
      return res.status(201).json({
        success: true,
        message: "Registration successful",
        data: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt
        }
      });

    } catch (error) {

      // Handle duplicate email conflicts
      if (error.code === 11000) {
        return res.status(409).json({
          success: false,
          message: "Email is already registered"
        });
      }

      console.error("Registration error:", error.name);

      return res.status(500).json({
        success: false,
        message: "Registration failed. Please try again."
      });
    }
  }
);

// ========================================
// USER LOGIN
// POST /api/auth/login
// ========================================

router.post(
  "/login",

  [
    body("email")
      .isString()
      .bail()
      .trim()
      .isEmail()
      .withMessage("Please enter a valid email")
      .bail()
      .toLowerCase(),

    body("password")
      .isString()
      .bail()
      .notEmpty()
      .withMessage("Password is required")
      .bail()
      .custom((value) => {
        if (Buffer.byteLength(value, "utf8") > 72) {
          throw new Error("Invalid password length");
        }

        return true;
      })
  ],

  async (req, res) => {
    try {

      // Validate login input
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array().map((error) => ({
            field: error.path,
            message: error.msg
          }))
        });
      }

      const { email, password } = req.body;

      // Find user and explicitly select password
      const user = await User.findOne({ email })
        .select("+password");

      // Check whether user exists
      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password"
        });
      }

      // Verify password
      const isPasswordValid =
        await user.comparePassword(password);

      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password"
        });
      }

      // Check account status
      if (!user.isActive) {
        return res.status(403).json({
          success: false,
          message: "Account is deactivated"
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        {
          userId: user._id.toString()
        },
        process.env.JWT_SECRET,
        {
          expiresIn: process.env.JWT_EXPIRES_IN || "7d",
          algorithm: "HS256"
        }
      );

      // Store token in HTTP-only cookie
      res.cookie("tunesphere_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60 * 1000
      });

      // Return safe user information
      return res.status(200).json({
        success: true,
        message: "Login successful",
        data: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          profileImage: user.profileImage
        }
      });

    } catch (error) {

      console.error("Login error:", error.name);

      return res.status(500).json({
        success: false,
        message: "Login failed. Please try again."
      });
    }
  }
);

// GET LOGGED-IN USER PROFILE
router.get("/profile", protect, (req, res) => {
    try {
        const user = req.user;

        return res.status(200).json({
            success: true,
            message: "Profile retrieved successfully",
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                profileImage: user.profileImage,
                isActive: user.isActive,
                createdAt: user.createdAt
            }
        });

    } catch (error) {
        console.error("Profile error:", error.name);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve user profile"
        });
    }
});

// LOGOUT USER
router.post("/logout", (req, res) => {
    try {
        res.clearCookie("tunesphere_token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/"
        });

        return res.status(200).json({
            success: true,
            message: "Logout successful"
        });

    } catch (error) {
        console.error("Logout error:", error.name);

        return res.status(500).json({
            success: false,
            message: "Logout failed. Please try again."
        });
    }
});


module.exports = router;
