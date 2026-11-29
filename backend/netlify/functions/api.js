
const serverless = require("serverless-http");
const app = require("../server");
const connectDB = require("../config/db");

const expressHandler = serverless(app);

exports.handler = async (event, context) => {
    try {
        context.callbackWaitsForEmptyEventLoop = false;

        await connectDB();

        return await expressHandler(event, context);

    } catch (error) {
        console.error("Netlify Function Error:", error);

        return {
            statusCode: 500,
            body: JSON.stringify({
                success: false,
                message: "Server error"
            })
        };
    }
};
