import express from "express";
import mongoose from "mongoose";
import tasksRouter from "../../src/routes/tasks.js";
import requireAuth from "../../src/middleware/authMiddleware.js";
import User from "../../src/models/User.js";
import { MongoMemoryServer } from "mongodb-memory-server";
import { afterAll, beforeAll, describe, expect, test } from "@jest/globals";
import request from "supertest";
import jwt from "jsonwebtoken";

const app = express();
app.use(express.json());
app.use("/api/tasks", requireAuth, tasksRouter);

let mongo;
let owner;
let token;

beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());

    const user = await User.create({
        name: "Task Test User",
        email: "task-test@example.com",
        passwordHash: "test-password"
    });
    owner = user._id.toString();
    token = jwt.sign(
        { userId: owner, role: "Member" },
        "some-random-long-string",
        { expiresIn: "1d" }
    );
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
});

describe("Test task based API calls/paths", () => {
    test("Need to create a new task without error", async () => {
        const response = await request(app)
            .post("/api/tasks")
            .set("authorization", `Bearer ${token}`)
            .send({
                title: "Task 1 from the test API",
                assignedTo: owner
            });
            
        expect(response.status).toBe(201);
        expect(response.body.task.title).toBe("Task 1 from the test API");
        expect(response.body.task.userId).toBe(owner);
    });

    test("Task title is missing", async () => {
        const response = await request(app)
            .post("/api/tasks")
            .set("authorization", `Bearer ${token}`)
            .send({ description: "This task has no title" });

        expect(response.status).toBe(400);
        expect(response.body.error).toMatch(/title/i);
    });

    test("Auth header is missing/empty", async () => {
        const missingHeaderResponse = await request(app)
            .post("/api/tasks")
            .send({ title: "Task 1", assignedTo: owner });

        const emptyHeaderResponse = await request(app)
            .post("/api/tasks")
            .set("authorization", "")
            .send({ title: "Task 1", assignedTo: owner });


        
        expect(missingHeaderResponse.status).toBe(401);
        expect(missingHeaderResponse.body).toEqual({ message: "Login required" });
        expect(emptyHeaderResponse.status).toBe(401);
        expect(emptyHeaderResponse.body).toEqual({ message: "Login required" });
    });
});