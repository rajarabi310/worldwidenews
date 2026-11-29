const bcrypt = require("bcryptjs");
const express = require("express");
const router = express.Router();

const { adminProtect } = require("../middleware/authMiddleware");
const User = require("../models/user");

// PROTECTED ADMIN DASHBOARD
router.get("/dashboard", adminProtect, (req, res) => {

    res.status(200).json({
        success: true,
        message: "Welcome to Admin Dashboard!",
        admin: {
            id: req.admin._id,
            name: req.admin.name,
            email: req.admin.email,
            role: req.admin.role
        }
    });

});

// TOTAL USERS COUNT
router.get("/users-count", adminProtect, async (req, res) => {

    try {
        const totalUsers = await User.countDocuments({
            role: "user"
        });

        res.status(200).json({
            success: true,
            totalUsers
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }

});

// GET ALL REGISTERED USERS - ADMIN ONLY
router.get("/users", adminProtect, async (req, res) => {
    try {
        const users = await User.find({ role: "user" })
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            totalUsers: users.length,
            users
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});
// CHANGE ADMIN PASSWORD
router.put("/change-password", adminProtect, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: "New password must be at least 6 characters."
            });
        }

        const admin = await User.findById(req.admin._id);

        const isMatch = await bcrypt.compare(
            currentPassword,
            admin.password
        );

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        admin.password = await bcrypt.hash(newPassword, 10);
        await admin.save();

        res.status(200).json({
            success: true,
            message: "Password changed successfully."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});
module.exports = router;
