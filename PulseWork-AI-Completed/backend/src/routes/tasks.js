import express from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";
import User from "../models/User.js";

const router = express.Router();
const visibleToUser = (userId) => ({
    $or: [{ userId }, { assignedTo: userId }]
});

router.get("/", async (req, res) => {
    try {
        const tasks = await Task.find(visibleToUser(req.user.userId))
            .sort({ createdAt: -1 });
        res.json(tasks);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.get("/:id", async (req, res) => {
    try {
        const task = await Task.findOne({
            _id: req.params.id,
            ...visibleToUser(req.user.userId)
        });
        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }
        res.json(task);
    } catch {
        res.status(400).json({ message: "Invalid Task ID" });
    }
});

router.post("/", async (req, res) => {
    const {
        title,
        description = "",
        status = "pending",
        assignedTo = req.user.userId
    } = req.body || {};

    if (!mongoose.isValidObjectId(assignedTo)) {
        return res.status(400).json({ message: "Select a valid assignee" });
    }

    try {
        const assignee = await User.findById(assignedTo).select("name");
        if (!assignee) {
            return res.status(404).json({ message: "Assignee not found" });
        }

        const task = await Task.create({
            title,
            description,
            status,
            owner: assignee.name,
            userId: req.user.userId,
            assignedTo: assignee._id
        });
        res.status(201).json({
            message: "Task Created Successfully",
            task
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.put("/:id", async (req, res) => {
    const updates = {};
    for (const field of ["title", "description", "status"]) {
        if (req.body?.[field] !== undefined) {
            updates[field] = req.body[field];
        }
    }

    try {
        if (req.body?.assignedTo !== undefined) {
            if (!mongoose.isValidObjectId(req.body.assignedTo)) {
                return res.status(400).json({ message: "Select a valid assignee" });
            }
            const assignee = await User.findById(req.body.assignedTo).select("name");
            if (!assignee) {
                return res.status(404).json({ message: "Assignee not found" });
            }
            updates.assignedTo = assignee._id;
            updates.owner = assignee.name;
        }

        const task = await Task.findOneAndUpdate(
            { _id: req.params.id, ...visibleToUser(req.user.userId) },
            { $set: updates },
            { new: true, runValidators: true }
        );
        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }
        res.json({ message: "Successfully Updated", task });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.delete("/:id", async (req, res) => {
    try {
        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            ...visibleToUser(req.user.userId)
        });
        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }
        res.json({ message: "Successfully Deleted", task });
    } catch {
        res.status(400).json({ message: "Invalid Task ID" });
    }
});
router.post("/wstask",(req,res)=>
{
    const {title,description='',status='To do',owner,workSpaceId}=req.body;
    Task.insertOne({
        title:title,
        description:description,
        owner:owner,
        status:status,
        userId:req.user.userId,
        workspaceId:workspaceId,
        taskVisibility:"Public"
    }).then((result)=>
    {
        res.json(result)
    }).catch((err)=>
    {
        res.status(400).json({message:err.message});
    })
})


export default router;
