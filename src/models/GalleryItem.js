import mongoose from "mongoose";

const gallerySchema = new mongoose.Schema(
  {
    title: { type: String, default: "", trim: true },
    category: {
      type: String,
      enum: ["store", "products", "events", "customers"],
      default: "products",
    },
    image: {
      url: { type: String, required: true },
      publicId: { type: String, default: "" },
      width: { type: Number, default: 0 },
      height: { type: Number, default: 0 },
    },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.GalleryItem ||
  mongoose.model("GalleryItem", gallerySchema);
