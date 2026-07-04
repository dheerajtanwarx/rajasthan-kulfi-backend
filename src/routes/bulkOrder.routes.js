import { Router } from "express";
import BulkOrder from "../models/BulkOrder.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// POST /api/bulk-orders — public submission (also captured for admin follow-up)
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { name, phone } = req.body;
    if (!name || !phone)
      return res.status(400).json({ message: "Name and phone are required." });
    const order = await BulkOrder.create(req.body);
    res.status(201).json({ order });
  })
);

// GET /api/bulk-orders — admin list
router.get(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const orders = await BulkOrder.find().sort({ createdAt: -1 });
    res.json({ count: orders.length, orders });
  })
);

// PATCH /api/bulk-orders/:id — admin update status
router.patch(
  "/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const order = await BulkOrder.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: "Order not found." });
    res.json({ order });
  })
);

// DELETE /api/bulk-orders/:id — admin
router.delete(
  "/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const order = await BulkOrder.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found." });
    res.json({ message: "Order deleted." });
  })
);

export default router;
