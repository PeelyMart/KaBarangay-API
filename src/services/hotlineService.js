import Hotline from "../models/hotline.js";

const fail = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  throw error;
};

const listHotlines = async () => {
  return Hotline.find().sort({ displayOrder: 1, createdAt: 1 });
};

const createHotline = async (payload) => {
  const requiredFields = [
    "category",
    "title",
    "description",
    "badgeText",
    "numberLabel",
    "number",
  ];

  for (const field of requiredFields) {
    if (!payload[field] || !String(payload[field]).trim()) {
      fail(`${field} is required`, 400);
    }
  }

  const hotline = new Hotline({
    category: payload.category,
    title: payload.title,
    description: payload.description,
    badgeText: payload.badgeText,
    numberLabel: payload.numberLabel,
    number: payload.number,
    iconKey: payload.iconKey || "default",
    displayOrder: payload.displayOrder ?? 0,
  });

  await hotline.save();
  return hotline;
};

const updateHotline = async (hotlineId, updates) => {
  const hotline = await Hotline.findById(hotlineId);
  if (!hotline) {
    fail("Hotline not found", 404);
  }

  const allowed = [
    "category",
    "title",
    "description",
    "badgeText",
    "numberLabel",
    "number",
    "iconKey",
    "displayOrder",
  ];

  for (const key of allowed) {
    if (updates[key] !== undefined) {
      hotline[key] = updates[key];
    }
  }

  await hotline.save();
  return hotline;
};

const deleteHotline = async (hotlineId) => {
  const hotline = await Hotline.findByIdAndDelete(hotlineId);
  if (!hotline) {
    fail("Hotline not found", 404);
  }
  return hotline;
};

export { listHotlines, createHotline, updateHotline, deleteHotline };