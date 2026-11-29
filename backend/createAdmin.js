require("dotenv").config();

const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/user");

const createAdmin = async () => {
    try {
        await connectDB();

        const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

        if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
            throw new Error("Admin details are missing from .env");
        }

        if (ADMIN_PASSWORD.length < 8) {
            throw new Error("Admin password must be at least 8 characters.");
        }

        let admin = await User.findOne({
            email: ADMIN_EMAIL.toLowerCase()
        });

        if (admin) {
            admin.role = "admin";
            admin.name = ADMIN_NAME;
            admin.password = await bcrypt.hash(ADMIN_PASSWORD, 12);

            await admin.save();

            console.log("Existing account promoted to Admin!");
        } else {
            const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

            admin = await User.create({
                name: ADMIN_NAME,
                email: ADMIN_EMAIL,
                password: hashedPassword,
                role: "admin"
            });

            console.log("Admin account created successfully!");
        }

        console.log("Admin Email:", admin.email);

        process.exit(0);

    } catch (error) {
        console.error("Admin Creation Failed:", error.message);
        process.exit(1);
    }
};

createAdmin();