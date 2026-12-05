import mongoose from "mongoose"



const requestSchema = new mongoose.Schema({
  uuid: {
    type: String,
    required: true,
    unique: true,
  },

  docType: {
    type: String,
    required: true,
  },

  receiptNumber: {
    type: String,
    required: true,
  },

  status: {
    type: String,
    enum: ["for validation", "open", "processing", "closed"],
    default: "for validation"
  },

  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Staff",
  },

  requestBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Citizen",
    required: true,
  },

  sendTo: {
    type: "String",
    required: true,
  },

  receipt: {
    type: "String",
    required: true,
  },

  rejectionReason: String,

}, { timestamps: true });

const DocRequest = mongoose.model("DocRequest", requestSchema);

export default DocRequest;
