// IMPORT DEPENDENCIES
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const path = require("path");

require("dotenv").config();

// DATABASE CONNECTION
const connectDB = require("./config/database");

// IMPORT ROUTES
const songRoutes = require("./routes/songRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const authRoutes = require("./routes/authRoutes");
const favoriteRoutes = require("./routes/favoriteRoutes");
const playlistRoutes = require("./routes/playlistRoutes");

// INITIALIZE EXPRESS
const app = express();
if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

// SECURITY HEADERS
app.use("/api", helmet());

// CORS CONFIGURATION
app.use(
    cors({
        origin: process.env.CLIENT_URL || "http://localhost:5173",
        credentials: true,
        methods: [
            "GET",
            "POST",
            "PUT",
            "PATCH",
            "DELETE",
            "OPTIONS"
        ],
        allowedHeaders: [
            "Content-Type",
            "Authorization"
        ]
    })
);

// GLOBAL MIDDLEWARE
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// GENERAL API RATE LIMIT
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});

// AUTHENTICATION RATE LIMIT
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: {
        success: false,
        message: "Too many authentication attempts. Try again later."
    }
});

// APPLY RATE LIMITS
app.use("/api", apiLimiter);

app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

// API ROUTES
app.use("/api/songs", songRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/playlists", playlistRoutes);

// HEALTH CHECK
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "TuneSphere backend is running"
    });
});


// HANDLE UNKNOWN API ENDPOINTS
app.use("/api", (req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found"
    });
});

// SERVE REACT PRODUCTION BUILD
if (process.env.NODE_ENV === "production") {

    const clientPath = path.join(
        __dirname,
        "../client/dist"
    );

    app.use(express.static(clientPath));

    app.get(/.*/, (req, res) => {
        res.sendFile(
            path.join(clientPath, "index.html")
        );
    });

}
// SERVER PORT
const PORT = process.env.PORT || 5000;

// START SERVER
async function startServer() {
    await connectDB();

    app.listen(PORT,"0.0.0.0", () => {
        console.log(
            `TuneSphere server running on port ${PORT}`
        );
    });
}

startServer();
