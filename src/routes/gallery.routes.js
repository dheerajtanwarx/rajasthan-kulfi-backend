import { Router } from "express";
import GalleryItem from "../models/GalleryItem.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireAuth } from "../middleware/auth.js";
import { deleteAsset } from "../config/cloudinary.js";

const router = Router();

// GET /api/gallery — public, optional ?category=
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    const items = await GalleryItem.find(filter).sort({ order: 1, createdAt: -1 });
    res.json({ count: items.length, items });
  })
);

// POST /api/gallery — admin
router.post(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const item = await GalleryItem.create(req.body);
    res.status(201).json({ item });
  })
);

// DELETE /api/gallery/:id — admin
router.delete(
  "/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const item = await GalleryItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Gallery item not found." });
    await deleteAsset(item.image?.publicId);
    await item.deleteOne();
    res.json({ message: "Gallery item deleted." });
  })
);

export default router;
