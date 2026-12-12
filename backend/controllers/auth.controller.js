const bcrypt = require("bcrypt");
const crypto = require("crypto");
const { generateToken } = require("../utils/jwt");
const { JWT_SECRET } = require("../config/env");

const User = require("../models/user.model");

const hashResetValue = (userId, value) =>
  crypto
    .createHmac("sha256", JWT_SECRET)
    .update(`${userId}:${value}`)
    .digest("hex");

const isMatchingHash = (storedHash, candidateHash) => {
  if (!storedHash || storedHash.length !== candidateHash.length) {
    return false;
  }

  return crypto.timingSafeEqual(
    Buffer.from(storedHash, "hex"),
    Buffer.from(candidateHash, "hex"),
  );
};

const startPasswordResetController = async (req, res) => {
  try {
    const email = req.body.email?.trim();
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: "No account found for this email" });
    }

    const code = crypto.randomInt(0, 10000).toString().padStart(4, "0");
    user.passwordResetCodeHash = hashResetValue(user._id, code);
    user.passwordResetExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    user.passwordResetAttempts = 0;
    user.passwordResetTokenHash = null;
    user.passwordResetTokenExpiresAt = null;
    await user.save();

    res.status(200).json({
      message: "Password reset PIN generated. It expires in 10 minutes.",
      otp: code,
    });
  } catch (error) {
    console.error("Unable to start password reset:", error);
    res.status(500).json({ error: "Unable to start password reset" });
  }
};

const verifyPasswordResetCodeController = async (req, res) => {
  try {
    const email = req.body.email?.trim();
    const code = req.body.code;
    if (!email || typeof code !== "string" || !/^\d{4}$/.test(code)) {
      return res
        .status(400)
        .json({ error: "A valid email and 4-digit PIN are required" });
    }

    const user = await User.findOne({ email });
    const now = new Date();
    if (
      !user ||
      !user.passwordResetCodeHash ||
      !user.passwordResetExpiresAt ||
      user.passwordResetExpiresAt <= now ||
      user.passwordResetAttempts >= 5
    ) {
      return res.status(400).json({ error: "Invalid or expired PIN" });
    }

    const candidateHash = hashResetValue(user._id, code);
    const resetQuery = {
      _id: user._id,
      passwordResetCodeHash: user.passwordResetCodeHash,
      passwordResetExpiresAt: { $gt: now },
      passwordResetAttempts: { $lt: 5 },
    };

    if (!isMatchingHash(user.passwordResetCodeHash, candidateHash)) {
      const attemptUser = await User.findOneAndUpdate(
        resetQuery,
        { $inc: { passwordResetAttempts: 1 } },
        { new: true },
      );
      if (attemptUser?.passwordResetAttempts >= 5) {
        await User.updateOne(
          {
            _id: user._id,
            passwordResetCodeHash: user.passwordResetCodeHash,
            passwordResetAttempts: { $gte: 5 },
          },
          {
            $unset: {
              passwordResetCodeHash: 1,
              passwordResetExpiresAt: 1,
            },
          },
        );
      }
      return res.status(400).json({ error: "Invalid or expired PIN" });
    }

    const resetToken = crypto.randomBytes(32).toString("base64url");
    const verifiedUser = await User.findOneAndUpdate(
      resetQuery,
      {
        $set: {
          passwordResetTokenHash: hashResetValue(user._id, resetToken),
          passwordResetTokenExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
        },
        $unset: {
          passwordResetCodeHash: 1,
          passwordResetExpiresAt: 1,
        },
      },
      { new: true },
    );

    if (!verifiedUser) {
      return res.status(400).json({ error: "Invalid or expired PIN" });
    }

    res.status(200).json({
      message: "PIN verified. You can now set a new password.",
      resetToken,
    });
  } catch (error) {
    console.error("Unable to verify password reset PIN:", error);
    res.status(500).json({ error: "Unable to verify password reset PIN" });
  }
};

const resetPasswordController = async (req, res) => {
  try {
    const { email, resetToken, newPassword, confirmPassword } = req.body;
    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof resetToken !== "string" ||
      !resetToken ||
      typeof newPassword !== "string" ||
      typeof confirmPassword !== "string"
    ) {
      return res
        .status(400)
        .json({ error: "All password reset fields are required" });
    }
    if (newPassword.length < 8) {
      return res
        .status(400)
        .json({ error: "Password must be at least 8 characters long" });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match" });
    }

    const user = await User.findOne({ email: email.trim() });
    if (
      !user ||
      !user.passwordResetTokenHash ||
      !user.passwordResetTokenExpiresAt
    ) {
      return res
        .status(400)
        .json({ error: "Invalid or expired password reset session" });
    }

    const tokenHash = hashResetValue(user._id, resetToken);
    if (
      user.passwordResetTokenExpiresAt <= new Date() ||
      !isMatchingHash(user.passwordResetTokenHash, tokenHash)
    ) {
      return res
        .status(400)
        .json({ error: "Invalid or expired password reset session" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const updatedUser = await User.findOneAndUpdate(
      {
        _id: user._id,
        passwordResetTokenHash: user.passwordResetTokenHash,
        passwordResetTokenExpiresAt: { $gt: new Date() },
      },
      {
        $set: { password: hashedPassword },
        $unset: {
          passwordResetTokenHash: 1,
          passwordResetTokenExpiresAt: 1,
          passwordResetAttempts: 1,
        },
      },
      { new: true },
    );

    if (!updatedUser) {
      return res
        .status(400)
        .json({ error: "Invalid or expired password reset session" });
    }

    const token = generateToken({ userId: updatedUser._id }, JWT_SECRET, "1h");
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "none",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 1000,
    });
    return res.status(200).json({ message: "Password reset successful" });
  } catch (error) {
    console.error("Unable to reset password:", error);
    return res.status(500).json({ error: "Unable to reset password" });
  }
};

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
  startPasswordResetController,
  verifyPasswordResetCodeController,
  resetPasswordController,
};

module.exports = controllers;
