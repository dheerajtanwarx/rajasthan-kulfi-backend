import { Router } from "express";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// GET /api/categories — public, with product counts
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const categories = await Category.find().sort({ order: 1, name: 1 });
    const counts = await Product.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(counts.map((c) => [c._id, c.count]));
    res.json({
      categories: categories.map((c) => ({
        ...c.toObject(),
        productCount: countMap[c.slug] || 0,
      })),
    });
  })
);

// POST /api/categories — admin
router.post(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const category = await Category.create(req.body);
    res.status(201).json({ category });
  })
);

// PUT /api/categories/:id — admin
router.put(
  "/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!category) return res.status(404).json({ message: "Category not found." });
    res.json({ category });
  })
);

// DELETE /api/categories/:id — admin
router.delete(
  "/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: "Category not found." });
    res.json({ message: "Category deleted." });
  })
);

export default router;
