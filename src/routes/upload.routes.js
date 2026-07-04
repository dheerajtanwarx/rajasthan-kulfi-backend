import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireAuth } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import { uploadBuffer } from "../config/cloudinary.js";

const router = Router();

// POST /api/upload — admin, single image (field: "image")
router.post(
  "/",
  requireAuth,
  upload.single("image"),
  asyncHandler(async (req, res) => {
    if (!req.file) return res.status(400).json({ message: "No image provided." });
    const result = await uploadBuffer(req.file.buffer);
    res.status(201).json(result);
  })
);

// POST /api/upload/multiple — admin, up to 8 images (field: "images")
router.post(
  "/multiple",
  requireAuth,
  upload.array("images", 8),
  asyncHandler(async (req, res) => {
    if (!req.files?.length)
      return res.status(400).json({ message: "No images provided." });
    const results = await Promise.all(
      req.files.map((f) => uploadBuffer(f.buffer))
    );
    res.status(201).json({ images: results });
  })
);

export default router;
