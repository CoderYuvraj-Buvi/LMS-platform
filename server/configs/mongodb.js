import mongoose from "mongoose";

let connectionPromise = null;

const buildMongoUri = (rawUri) => {
    const trimmed = String(rawUri || "").trim();
    if (!trimmed) {
        throw new Error("MONGODB_URI is not configured in environment variables");
    }

    const qIndex = trimmed.indexOf("?");
    const base = (qIndex === -1 ? trimmed : trimmed.slice(0, qIndex)).replace(/\/+$/, "");
    const query = qIndex === -1 ? "" : trimmed.slice(qIndex);
    const hasDbName = /^mongodb(\+srv)?:\/\/[^/]+\/[^/]+$/.test(base);
    return `${hasDbName ? base : `${base}/lms`}${query}`;
};

// Connect to the MongoDB database (cached for serverless deployments)
const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (!connectionPromise) {
        const uri = buildMongoUri(process.env.MONGODB_URI);
        mongoose.connection.on("connected", () => console.log("Database Connected"));
        connectionPromise = mongoose.connect(uri).catch((error) => {
            connectionPromise = null;
            throw error;
        });
    }

    await connectionPromise;
    return mongoose.connection;
};

export default connectDB;
