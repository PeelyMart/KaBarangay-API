import { randomUUID } from "crypto";
import Complaint from "../models/complaint.js";
import Citizen from "../models/citizen.js";

const fail = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  throw error;
};

const findCitizenById = async (citizenId) => {
  const citizen = await Citizen.findById(citizenId);
  if (!citizen) {
    fail("Citizen not found", 404);
  }
  return citizen;
};

const assertCitizenVerified = (citizen) => {
  if (!citizen.isVerified) {
    fail("Citizen is not verified", 403);
  }
};

const createComplaint = async (citizenId, { complaintType, description }) => {
  const citizen = await findCitizenById(citizenId);
  assertCitizenVerified(citizen);

  if (!complaintType || !complaintType.trim()) {
    fail("complaintType is required", 400);
  }

  if (!description || !description.trim()) {
    fail("description is required", 400);
  }

  const complaint = new Complaint({
    uuid: randomUUID(),
    complaintType,
    description,
    requestBy: citizenId,
    email: citizen.email,
  });

  await complaint.save();

  return complaint;
};

const listComplaints = async (citizenId) => {
  return Complaint.find({ requestBy: citizenId });
};

const listAllComplaints = async () => {
  return Complaint.find()
    .populate("requestBy", "firstName lastName email")
    .populate("processedBy", "firstName lastName position")
    .sort({ createdAt: -1 });
};

const applyUpdate = (complaint, updates) => {
  const allowed = ["status", "processedBy"];

  for (const key of allowed) {
    if (updates[key] !== undefined) {
      complaint[key] = updates[key];
    }
  }

  return complaint;
};

const updateComplaint = async (complaintId, updates) => {
  const complaint = await Complaint.findById(complaintId);
  if (!complaint) {
    fail("Complaint not found", 404);
  }

  applyUpdate(complaint, updates);

  await complaint.save();

  return complaint;
};

const deleteComplaint = async (complaintId) => {
  const complaint = await Complaint.findByIdAndDelete(complaintId);
  if (!complaint) {
    fail("Complaint not found", 404);
  }
  return complaint;
};

export { createComplaint, listComplaints, listAllComplaints, updateComplaint, deleteComplaint };
