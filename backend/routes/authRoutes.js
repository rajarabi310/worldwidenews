
const jwt = require("jsonwebtoken");
const express = require("express");
const router = express.Router();

const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const User = require("../models/user");
const PendingSignup = require("../models/PendingSignup");
const transporter = require("../config/email");


// ======================================
// SEND SIGNUP OTP
// ======================================

router.post("/send-otp", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide name, email and password."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters."
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered!"
            });
        }

        const otp = crypto.randomInt(100000, 1000000).toString();

        const hashedPassword = await bcrypt.hash(password, 10);
        const hashedOTP = await bcrypt.hash(otp, 10);

        await PendingSignup.deleteOne({
            email: normalizedEmail
        });

        const pendingSignup = new PendingSignup({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            otp: hashedOTP,
            expiresAt: new Date(Date.now() + 5 * 60 * 1000)
        });

        await pendingSignup.save();

        try {
            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: normalizedEmail,
                subject: "Verify Your WORLD WIDE NEWS Account",
                text: `Your verification code is ${otp}. It will expire in 5 minutes.`,
                html: `
                    <div style="font-family:Arial;padding:25px;">
                        <h2>WORLD WIDE NEWS</h2>
                        <h3>Email Verification</h3>
                        <p>Hello ${name.trim()},</p>
                        <p>Your verification code is:</p>
                        <h1 style="color:#e51d35;letter-spacing:8px;">
                            ${otp}
                        </h1>
                        <p>This code will expire in 5 minutes.</p>
                        <p>If you did not request this code, ignore this email.</p>
                    </div>
                `
            });

        } catch (emailError) {
            await PendingSignup.deleteOne({
                email: normalizedEmail
            });

            throw emailError;
        }

        res.status(200).json({
            success: true,
            message: "Verification code sent to your email."
        });

    } catch (error) {
        console.error("SEND OTP ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Unable to send verification code."
        });
    }
});


// ======================================
// VERIFY OTP AND CREATE ACCOUNT
// ======================================

router.post("/verify-otp", async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Please provide email and OTP."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const pendingSignup = await PendingSignup.findOne({
            email: normalizedEmail,
            expiresAt: { $gt: new Date() }
        });

        if (!pendingSignup) {
            return res.status(400).json({
                success: false,
                message: "OTP expired or signup session not found. Please request a new OTP."
            });
        }

        const isOTPValid = await bcrypt.compare(
            otp.toString(),
            pendingSignup.otp
        );

        if (!isOTPValid) {
            return res.status(400).json({
                success: false,
                message: "Invalid verification code."
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            await PendingSignup.deleteOne({
                email: normalizedEmail
            });

            return res.status(409).json({
                success: false,
                message: "Email already registered!"
            });
        }

        const newUser = new User({
            name: pendingSignup.name,
            email: pendingSignup.email,
            password: pendingSignup.password
        });

        const savedUser = await newUser.save();

        await PendingSignup.deleteOne({
            email: normalizedEmail
        });

        res.status(201).json({
            success: true,
            message: "Email verified and account created successfully!",
            user: {
                id: savedUser._id,
                name: savedUser.name,
                email: savedUser.email,
                role: savedUser.role
            }
        });

    } catch (error) {
        console.error("VERIFY OTP ERROR:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// ======================================
// FORGOT PASSWORD - SEND OTP
// ======================================

router.post("/forgot-password", async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Please provide your email address."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        // Generic response to avoid revealing registered emails
        if (!user) {
            return res.status(200).json({
                success: true,
                message: "If an account exists with this email, a verification code will be sent."
            });
        }

        const otp = crypto.randomInt(100000, 1000000).toString();
        const hashedOTP = await bcrypt.hash(otp, 10);

        await PendingSignup.deleteOne({
            email: normalizedEmail
        });

        const pendingReset = new PendingSignup({
            name: user.name,
            email: normalizedEmail,
            password: user.password,
            otp: hashedOTP,
            expiresAt: new Date(Date.now() + 5 * 60 * 1000)
        });

        await pendingReset.save();

        try {
            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: normalizedEmail,
                subject: "WORLD WIDE NEWS - Password Reset Code",
                text: `Your password reset code is ${otp}. It expires in 5 minutes.`,
                html: `
                    <div style="font-family:Arial;padding:25px;">
                        <h2>WORLD WIDE NEWS</h2>
                        <h3>Password Reset</h3>
                        <p>Hello ${user.name},</p>
                        <p>Your password reset verification code is:</p>
                        <h1 style="color:#e51d35;letter-spacing:8px;">
                            ${otp}
                        </h1>
                        <p>This code will expire in 5 minutes.</p>
                        <p>If you did not request a password reset, ignore this email.</p>
                    </div>
                `
            });

        } catch (emailError) {
            await PendingSignup.deleteOne({
                email: normalizedEmail
            });

            throw emailError;
        }

        res.status(200).json({
            success: true,
            message: "If an account exists with this email, a verification code will be sent."
        });

    } catch (error) {
        console.error("FORGOT PASSWORD ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Unable to process password reset request."
        });
    }
});


// ======================================
// RESET PASSWORD - VERIFY OTP AND UPDATE
// ======================================

router.post("/reset-password", async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;

        if (!email || !otp || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Please provide email, OTP and new password."
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters."
            });
        }

        if (!/^\d{6}$/.test(otp.toString())) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid 6-digit OTP."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const pendingReset = await PendingSignup.findOne({
            email: normalizedEmail,
            expiresAt: { $gt: new Date() }
        });

        if (!pendingReset) {
            return res.status(400).json({
                success: false,
                message: "Reset code expired or not found. Please request a new code."
            });
        }

        const isOTPValid = await bcrypt.compare(
            otp.toString(),
            pendingReset.otp
        );

        if (!isOTPValid) {
            return res.status(400).json({
                success: false,
                message: "Invalid verification code."
            });
        }

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            await PendingSignup.deleteOne({
                email: normalizedEmail
            });

            return res.status(400).json({
                success: false,
                message: "Account not found."
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        user.password = hashedPassword;
        await user.save();

        await PendingSignup.deleteOne({
            email: normalizedEmail
        });

        res.status(200).json({
            success: true,
            message: "Password reset successfully. Please login with your new password."
        });

    } catch (error) {
        console.error("RESET PASSWORD ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Unable to reset password."
        });
    }
});


// ======================================
// USER LOGIN
// ======================================

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide email and password."
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        res.status(200).json({
            success: true,
            message: "Login successful!",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// ======================================
// SEPARATE ADMIN LOGIN
// ======================================

router.post("/admin-login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide admin email and password."
            });
        }

        if (!process.env.ADMIN_JWT_SECRET) {
            throw new Error("Admin JWT secret is missing.");
        }

        const admin = await User.findOne({
            email: email.trim().toLowerCase(),
            role: "admin"
        });

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Invalid admin email or password."
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid admin email or password."
            });
        }

        const token = jwt.sign(
            {
                id: admin._id,
                role: "admin"
            },
            process.env.ADMIN_JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        res.status(200).json({
            success: true,
            message: "Admin login successful!",
            token,
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


module.exports = router;
