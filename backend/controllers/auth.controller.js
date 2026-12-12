const bcrypt = require("bcrypt");
const { generateToken } = require("../utils/jwt");
const { JWT_SECRET } = require("../config/env");

const User = require("../models/user.model");

const loginController = async (req, res) => {
  try {
    const [email, password] = req.loginData;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    const token = generateToken({ userId: user._id }, JWT_SECRET, "1h");

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    await User.updateOne(
      {
        _id: user._id,
        $or: [{ lastLoginBonusAt: { $lt: today } }, { lastLoginBonusAt: null }],
      },
      {
        $inc: { coinPoints: 5 },
        $set: { lastLoginBonusAt: today },
      },
    );
    const updatedUser = await User.findById(user._id).select("coinPoints");
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "none",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 1000,
    });
    res.status(200).json({
      message: "Login successful",
      coinPoints: updatedUser.coinPoints,
    });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Authentication failed", errorMessage: error.message });
  }
};

const signUpController = async (req, res) => {
  try {
    const { userName, email, password, age } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "Email already exists" });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    if (!hashedPassword) {
      throw new Error("Password hashing failed");
    }

    const user = new User({
      name: userName,
      email: email,
      password: hashedPassword,
      age: age,
      coinPoints: 20,
    });
    const savedUser = await user.save();
    if (!savedUser) {
      throw new Error("User not saved");
    }
    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: savedUser._id,
        name: savedUser.name,
        email: savedUser.email,
        age: savedUser.age,
        coinPoints: savedUser.coinPoints,
      },
    });
  } catch (err) {
    console.error("Error during signup:", err);
    res
      .status(500)
      .json({ error: "Internal Server Error", errorMessage: err.message });
  }
};

const currentUserController = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select(
      "name email age followers following createdAt coinPoints subscriptionPlan subscriptionStatus subscriptionStartedAt",
    );

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        age: user.age,
        followers: user.followers.length,
        following: user.following.length,
        createdAt: user.createdAt,
        coinPoints: user.coinPoints,
        subscription: {
          plan: user.subscriptionPlan,
          status: user.subscriptionStatus,
          startedAt: user.subscriptionStartedAt,
          simulated: user.subscriptionStatus === "active",
        },
      },
    });
  } catch (error) {
    console.error("Unable to load current user:", error);
    res.status(500).json({ error: "Unable to load current user" });
  }
};

const logoutController = (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
    res.json({ message: "Logout successful" });
  } catch (error) {
    console.error("Error during logout:", error);
    res.status(500).json({ error: "Logout failed" });
  }
};

const controllers = {
  loginController,
  signUpController,
  currentUserController,
  logoutController,
};

module.exports = controllers;
