import mongoose from "mongoose";

const hotlineSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    badgeText: {
      type: String,
      required: true,
      trim: true,
    },
    numberLabel: {
      type: String,
      required: true,
      trim: true,
    },
    number: {
      type: String,
      required: true,
      trim: true,
    },
    iconKey: {
      type: String,
      enum: ["tanod", "medical", "fire", "police", "disaster", "default"],
      default: "default",
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

const Hotline = mongoose.model("Hotline", hotlineSchema);

export default Hotline;