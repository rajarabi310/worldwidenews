
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const savedNewsRoutes = require("./routes/savedNewsRoutes");
const connectDB = require("./config/db");

const newsRoutes = require("./routes/newsRoutes");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const categoryRoutes = require("./routes/categoryRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Static uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Test routes
app.get("/", (req, res) => {
    res.send("WORLD WIDE NEWS CMS Backend is Running!");
});

app.get("/test", (req, res) => {
    res.send("API Test Working!");
});

// API Routes
app.use("/api/news", newsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/saved-news", savedNewsRoutes);

// Local development server
if (require.main === module) {
    const PORT = process.env.PORT || 5000;

    const startServer = async () => {
        try {
            await connectDB();

            app.listen(PORT, () => {
                console.log(`Server running at http://localhost:${PORT}`);
            });
        } catch (error) {
            console.error("Server failed:", error.message);
        }
    };

    startServer();
}

module.exports = app;
