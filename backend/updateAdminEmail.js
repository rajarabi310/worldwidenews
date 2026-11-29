require("dotenv").config();

const connectDB = require("./config/db");
const User = require("./models/user");

const updateAdminEmail = async () => {
    try {
        await connectDB();

        const oldEmail = "rajarai310@email.com";
        const newEmail = "rajarabi310@gmail.com";

        const admin = await User.findOne({
            email: oldEmail,
            role: "admin"
        });

        if (!admin) {
            throw new Error("Existing admin account not found.");
        }

        const existingUser = await User.findOne({
            email: newEmail
        });

        if (existingUser) {
            throw new Error("New email is already registered.");
        }

        admin.email = newEmail;
        await admin.save();

        console.log("Admin email updated successfully!");
        console.log("New Email:", admin.email);

        process.exit(0);

    } catch (error) {
        console.error("Email Update Failed:", error.message);
        process.exit(1);
    }
};

updateAdminEmail();