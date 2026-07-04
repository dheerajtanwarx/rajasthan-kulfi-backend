import { Router } from "express";
import Product from "../models/Product.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireAuth } from "../middleware/auth.js";
import { deleteAsset } from "../config/cloudinary.js";

const router = Router();

// GET /api/products  — public list with optional filters
// ?category=kulfi&featured=true&available=true&search=malai
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { category, featured, available, search } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (featured === "true") filter.featured = true;
    if (available === "true") filter.available = true;
    if (search) filter.name = { $regex: String(search), $options: "i" };

    const products = await Product.find(filter).sort({ order: 1, createdAt: -1 });
    res.json({ count: products.length, products });
  })
);

// GET /api/products/:idOrSlug — public single
router.get(
  "/:idOrSlug",
  asyncHandler(async (req, res) => {
    const { idOrSlug } = req.params;
    const isId = /^[0-9a-fA-F]{24}$/.test(idOrSlug);
    const product = await Product.findOne(
      isId ? { _id: idOrSlug } : { slug: idOrSlug }
    );
    if (!product) return res.status(404).json({ message: "Product not found." });

    const related = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
      available: true,
    })
      .limit(4)
      .sort({ order: 1 });

    res.json({ product, related });
  })
);

// POST /api/products — admin create
router.post(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const product = await Product.create(req.body);
    res.status(201).json({ product });
  })
);

// PUT /api/products/:id — admin update
router.put(
  "/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found." });
    Object.assign(product, req.body);
    await product.save();
    res.json({ product });
  })
);

// DELETE /api/products/:id — admin delete (also removes Cloudinary images)
router.delete(
  "/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found." });
    await Promise.all((product.images || []).map((img) => deleteAsset(img.publicId)));
    await product.deleteOne();
    res.json({ message: "Product deleted." });
  })
);

export default router;
