import mongoose from "mongoose";

const requestSchema = new mongoose.Schema(
  {
    uuid: {
      type: String,
      required: true,
      unique: true,
    },

    nameOfEquipment: {
      type: String,
      required: true,
    },

    quantity: {
      type: Number,
    },

    purpose: {
      type: String,
      required: true,
    },

    bookingDate: {
      type: String,
      required: true,
    },

    bookingTime: {
      type: String,
      required: true,
    },

    contactNumber: {
      type: String,
    },

    requestBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Citizen",
      required: true,
    },

    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Staff",
    },

    returnedDate: {
      type: Date,
    },

    status: {
      type: String,
      enum: ["requesting", "borrowing", "returned", "rejected"],
      default: "requesting",
    },

    rejectionReason: String,
  },
  { timestamps: true }
);

const EquipRequest = mongoose.model("EquipRequest", requestSchema);

export default EquipRequest;
