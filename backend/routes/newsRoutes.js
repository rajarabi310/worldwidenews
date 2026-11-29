
const express = require("express");
const router = express.Router();

const News = require("../models/News");
const upload = require("../middleware/uploadMiddleware");
const { adminProtect } = require("../middleware/authMiddleware");

// CREATE NEWS - ADMIN ONLY
router.post("/", adminProtect, upload.single("image"), async (req, res) => {
    try {
        const { title, category, description, author, content, status } = req.body;

        const news = await News.create({
            title,
            category,
            description,
            author,
            content,
            status: status || "Draft",
            image: req.file ? `/uploads/${req.file.filename}` : ""
        });

        res.status(201).json({
            success: true,
            message: "News created successfully!",
            news
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// GET ALL NEWS - PUBLIC
router.get("/", async (req, res) => {
    try {
        const news = await News.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            news
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// GET NEWS BY ID - PUBLIC
router.get("/:id", async (req, res) => {
    try {
        const news = await News.findById(req.params.id);

        if (!news) {
            return res.status(404).json({
                success: false,
                message: "News not found"
            });
        }

        res.status(200).json({
            success: true,
            news
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// UPDATE NEWS - ADMIN ONLY
router.put("/:id", adminProtect, async (req, res) => {
    try {
        const news = await News.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!news) {
            return res.status(404).json({
                success: false,
                message: "News not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "News updated successfully!",
            news
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// DELETE NEWS - ADMIN ONLY
router.delete("/:id", adminProtect, async (req, res) => {
    try {
        const news = await News.findByIdAndDelete(req.params.id);

        if (!news) {
            return res.status(404).json({
                success: false,
                message: "News not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "News deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
