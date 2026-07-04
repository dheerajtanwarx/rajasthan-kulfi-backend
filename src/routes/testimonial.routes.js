import { Router } from "express";
import Testimonial from "../models/Testimonial.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireAuth } from "../middleware/auth.js";
import { deleteAsset } from "../config/cloudinary.js";

const router = Router();

// GET /api/testimonials — public shows only published; admin (?all=true) shows all
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const filter = req.query.all === "true" ? {} : { published: true };
    const testimonials = await Testimonial.find(filter).sort({ order: 1, createdAt: -1 });
    res.json({ count: testimonials.length, testimonials });
  })
);

// POST /api/testimonials — admin
router.post(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const testimonial = await Testimonial.create(req.body);
    res.status(201).json({ testimonial });
  })
);

// PUT /api/testimonials/:id — admin
router.put(
  "/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const testimonial = await Testimonial.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!testimonial) return res.status(404).json({ message: "Testimonial not found." });
    res.json({ testimonial });
  })
);

// DELETE /api/testimonials/:id — admin
router.delete(
  "/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) return res.status(404).json({ message: "Testimonial not found." });
    await deleteAsset(testimonial.photo?.publicId);
    await testimonial.deleteOne();
    res.json({ message: "Testimonial deleted." });
  })
);

export default router;
