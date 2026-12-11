import "dotenv/config";

import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { rateLimit } from "express-rate-limit";
import { createServer } from "http";
import { Server } from "socket.io";
import morgan from "morgan";
import logger from "../config/logger.js";

// Import routes
import authRouter from "./routes/auth.js";
import tasksRouter from "./routes/tasks.js";
import usersRouter from "./routes/users.js";
import aiRouter from "./routes/ai.js";

// Import socket files
//import { SocketAuth } from "../socket/SocketAuth.js";
import SocketAuth from "../socket/SocketAuth.js";
import SocketHandler from "../socket/SocketHandler.js";
import workspaceHandler from "../socket/workspaceHandler.js";

// Authentication middleware
import requireAuth from "./middleware/authMiddleware.js";

const app = express();

// Create HTTP server
const server = createServer(app);

// Create Socket.IO server
const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"]
    }
});

// Express middleware
app.use(express.json({ limit: "10mb" }));
app.use(cors());

// Request logger
app.use((req, res, next) => {
    console.log("Request:", req.method, req.path);
    next();
});

// Gemini AI rate limiter
const aiRateLimit = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many Gemini requests. Please wait one minute and try again."
    }
});

// Home route
app.get("/", (req, res) => {
    res.json({
        application: "PulseWorks AI",
        message: "Welcome to PulseWorks AI API"
    });
});

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        application: "PulseWorks AI",
        status: "running"
    });
});

// Authentication routes
app.use("/api/auth", authRouter);

// Protected task routes
app.use("/api/tasks", requireAuth, tasksRouter);

// User routes
app.use("/api/users", usersRouter);

// Protected Gemini AI routes
app.use("/api/ai", requireAuth, aiRateLimit, aiRouter);

// Test delete route
app.delete("/test-delete", (req, res) => {
    res.status(200).json({
        message: "DELETE API is working"
    });
});

// Socket authentication
io.use(SocketAuth);

// Socket connection
io.on("connection", (socket) => {

    console.log("User connected:", socket.user);

    // Personal socket events
    SocketHandler(io, socket);

    // Workspace socket events
    workspaceHandler(io, socket);

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });

});
app.use(
    morgan("combined", {
        stream: {
            write: (message) => {
                logger.http(message.trim());
            }
        }
    })
);

// MongoDB connection and server start
mongoose.connect(process.env.MONGO_URL)
    .then(() => {
        console.log("MongoDB connected successfully");

        const port = Number(process.env.PORT) || 3000;
        server.listen(port, () => {
            console.log(`PulseWorks AI API running on port ${port}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    });