import mongoose from "mongoose";
import { slugify } from "../utils/slugify.js";

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
    alt: { type: String, default: "" },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, index: true },
    category: { type: String, required: true, trim: true }, // category slug
    categoryName: { type: String, default: "" },
    tag: { type: String, default: "", trim: true }, // e.g. Signature, Royal, Seasonal
    shortDescription: { type: String, default: "", trim: true },
    description: { type: String, default: "", trim: true },
    ingredients: { type: [String], default: [] },
    price: { type: Number, required: true, min: 0 },
    unit: { type: String, default: "per plate" }, // per plate / per kg / per glass
    available: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    images: { type: [imageSchema], default: [] },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.pre("validate", async function (next) {
  if (this.name && (!this.slug || this.isModified("name"))) {
    let base = slugify(this.name);
    let slug = base;
    let n = 1;
    // ensure uniqueness
    while (
      await mongoose.models.Product.exists({ slug, _id: { $ne: this._id } })
    ) {
      slug = `${base}-${n++}`;
    }
    this.slug = slug;
  }
  next();
});

productSchema.virtual("image").get(function () {
  return this.images?.[0]?.url || "";
});

productSchema.set("toJSON", { virtuals: true });
productSchema.set("toObject", { virtuals: true });

export default mongoose.models.Product || mongoose.model("Product", productSchema);
