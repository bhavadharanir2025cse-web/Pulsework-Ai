import { Router } from "express";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import User from "../models/User.js";

const router = Router();

const toPublicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
});

router.get("/", async (req, res) => {
  try {
    const users = await User.find()
      .select("name email role")
      .sort({ name: 1 })
      .lean();

    res.json(users.map(toPublicUser));
  } catch (error) {
    console.error("Failed to load users:", error.message);
    res.status(500).json({ message: "Failed to load users" });
  }
});

router.post("/", async (req, res) => {
  const { name, email, password, role = "member" } = req.body || {};

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !password
  ) {
    return res.status(400).json({
      message: "Name, email and password are required",
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      message: "Password must be at least 8 characters long",
    });
  }

  if (!["admin", "member"].includes(role)) {
    return res.status(400).json({ message: "Role must be admin or member" });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role,
    });

    return res.status(201).json({
      message: "User created successfully",
      user: toPublicUser(user),
    });
  } catch (error) {
    console.error("Failed to create user:", error.message);
    if (error.code === 11000) {
      return res.status(409).json({
        message: "An account with this email already exists",
      });
    }
    return res.status(500).json({ message: "Failed to create user" });
  }
});

router.put("/:id", async (req, res) => {
  const { name, email, password, role } = req.body || {};

  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !["admin", "member"].includes(role) ||
    (password !== undefined && typeof password !== "string")
  ) {
    return res.status(400).json({
      message: "Name, email and a valid role are required",
    });
  }

  if (password && password.length < 8) {
    return res.status(400).json({
      message: "Password must be at least 8 characters long",
    });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const duplicate = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.params.id },
    });

    if (duplicate) {
      return res.status(409).json({
        message: "An account with this email already exists",
      });
    }

    const updates = {
      name: name.trim(),
      email: normalizedEmail,
      role,
    };
    if (password) {
      updates.passwordHash = await bcrypt.hash(password, 10);
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select("name email role");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json({
      message: "User updated successfully",
      user: toPublicUser(user),
    });
  } catch (error) {
    console.error("Failed to update user:", error.message);
    if (error.code === 11000) {
      return res.status(409).json({
        message: "An account with this email already exists",
      });
    }
    return res.status(500).json({ message: "Failed to update user" });
  }
});

router.delete("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  if (req.user?._id?.toString() === req.params.id) {
    return res.status(400).json({ message: "You cannot delete your own account" });
  }

  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Failed to delete user:", error.message);
    return res.status(500).json({ message: "Failed to delete user" });
  }
});

export default router;
