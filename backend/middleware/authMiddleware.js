
const jwt = require("jsonwebtoken");
const User = require("../models/user");

// PUBLIC USER AUTHENTICATION
const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Not authorized. Please login first."
            });
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Token is missing."
            });
        }

        if (!process.env.JWT_SECRET) {
            console.log("JWT_SECRET is missing in .env");

            return res.status(500).json({
                success: false,
                message: "Server authentication configuration error."
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User no longer exists."
            });
        }

        req.user = user;
        next();

    } catch (error) {
        console.log("USER JWT ERROR NAME:", error.name);
        console.log("USER JWT ERROR MESSAGE:", error.message);
        console.log("JWT SECRET EXISTS:", !!process.env.JWT_SECRET);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired user token."
        });
    }
};


// SEPARATE ADMIN AUTHENTICATION
const adminProtect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Admin authentication required."
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.ADMIN_JWT_SECRET
        );

        const admin = await User.findById(decoded.id).select("-password");

        if (!admin || admin.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access denied."
            });
        }

        req.admin = admin;
        next();

    } catch (error) {
        console.log("ADMIN JWT ERROR:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired admin token."
        });
    }
};


// EXISTING ADMIN ROLE CHECK
const adminOnly = (req, res, next) => {
    if (req.user && req.user.role === "admin") {
        return next();
    }

    return res.status(403).json({
        success: false,
        message: "Access denied. Admin permission required."
    });
};


module.exports = {
    protect,
    adminOnly,
    adminProtect
};
