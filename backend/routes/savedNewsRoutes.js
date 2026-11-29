
const express = require("express");
const router = express.Router();

const mongoose = require("mongoose");

const User = require("../models/user");
const News = require("../models/News");

const { protect } = require("../middleware/authMiddleware");


// GET ALL SAVED NEWS
router.get("/", protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate("savedNews");

        const savedNews = user.savedNews.filter(news => news !== null);

        res.status(200).json({
            success: true,
            savedNews
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch saved news."
        });
    }
});


// SAVE NEWS
router.post("/:newsId", protect, async (req, res) => {
    try {
        const { newsId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(newsId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid news ID."
            });
        }

        const news = await News.findById(newsId);

        if (!news) {
            return res.status(404).json({
                success: false,
                message: "News not found."
            });
        }

        await User.findByIdAndUpdate(
            req.user._id,
            {
                $addToSet: { savedNews: newsId }
            }
        );

        res.status(200).json({
            success: true,
            message: "News saved successfully."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to save news."
        });
    }
});


// REMOVE SAVED NEWS
router.delete("/:newsId", protect, async (req, res) => {
    try {
        const { newsId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(newsId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid news ID."
            });
        }

        await User.findByIdAndUpdate(
            req.user._id,
            {
                $pull: { savedNews: newsId }
            }
        );

        res.status(200).json({
            success: true,
            message: "News removed from saved list."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to remove saved news."
        });
    }
});


module.exports = router;
