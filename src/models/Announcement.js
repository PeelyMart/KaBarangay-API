import mongoose from "mongoose"

const announceSchema = new mongoose.Schema({
  uuid: {
    type: String,
    required: true,
    unique: true,
  },

  title: {
    type: String,
    required: true,
  },

  body: {
    type: String,
  },

  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Staff",
  },
}, { timestamps: true });

const Announcement = mongoose.model('Announcement', announceSchema);

export default Announcement;
