import { Router } from "express";
import Admin from "../models/Admin.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { signToken, requireAuth } from "../middleware/auth.js";

const router = Router();

const cookieOpts = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

// POST /api/auth/login
router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email and password are required." });

    const admin = await Admin.findOne({ email: String(email).toLowerCase().trim() });
    if (!admin || !(await admin.comparePassword(password)))
      return res.status(401).json({ message: "Invalid email or password." });

    const token = signToken(admin);
    res.cookie("token", token, cookieOpts);
    res.json({
      token,
      admin: { id: admin._id, name: admin.name, email: admin.email },
    });
  })
);

// GET /api/auth/me
router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ admin: req.admin });
  })
);

// POST /api/auth/logout
router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out." });
});

export default router;
