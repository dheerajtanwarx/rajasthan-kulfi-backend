import { Router } from "express";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import BulkOrder from "../models/BulkOrder.js";
import Testimonial from "../models/Testimonial.js";
import GalleryItem from "../models/GalleryItem.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// GET /api/stats — admin dashboard statistics
router.get(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const [
      products,
      availableProducts,
      categories,
      testimonials,
      galleryItems,
      totalBulkOrders,
      newBulkOrders,
      recentOrders,
      byCategory,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ available: true }),
      Category.countDocuments(),
      Testimonial.countDocuments(),
      GalleryItem.countDocuments(),
      BulkOrder.countDocuments(),
      BulkOrder.countDocuments({ status: "new" }),
      BulkOrder.find().sort({ createdAt: -1 }).limit(5),
      Product.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
    ]);

    res.json({
      stats: {
        products,
        availableProducts,
        categories,
        testimonials,
        galleryItems,
        totalBulkOrders,
        newBulkOrders,
      },
      recentOrders,
      byCategory,
    });
  })
);

export default router;
