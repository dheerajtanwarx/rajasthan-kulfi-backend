import mongoose from "mongoose";

const bulkOrderSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    eventDate: { type: String, default: "" },
    eventType: { type: String, default: "" },
    guests: { type: Number, default: 0 },
    message: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["new", "contacted", "confirmed", "closed"],
      default: "new",
    },
  },
  { timestamps: true }
);

export default mongoose.models.BulkOrder ||
  mongoose.model("BulkOrder", bulkOrderSchema);
