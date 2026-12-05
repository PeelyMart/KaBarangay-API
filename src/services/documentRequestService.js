import { randomUUID } from "crypto";
import DocRequest from "../models/documentRequest.js";
import Citizen from "../models/citizen.js";
import { saveImage } from "./storageService.js";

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

const resolveSendTo = (citizen, sendTo) => {
  return sendTo || citizen.email;
};

const resolveReceiptUri = async (file, receipt) => {
  if (file) {
    return saveImage(file);
  }
  if (receipt) {
    return receipt;
  }
  fail("Receipt image is required", 400);
};

const listRequests = async (citizenId) => {
  return DocRequest.find({ requestBy: citizenId });
};

const listAllRequests = async () => {
  return DocRequest.find()
    .populate("requestBy", "firstName lastName email")
    .populate("processedBy", "firstName lastName position")
    .sort({ createdAt: -1 });
};

const createRequest = async (citizenId, { docType, receiptNumber, sendTo, receipt, file }) => {
  const citizen = await findCitizenById(citizenId);
  assertCitizenVerified(citizen);

  if (!docType) {
    fail("docType is required", 400);
  }

  if (!receiptNumber || !receiptNumber.trim()) {
    fail("receiptNumber is required", 400);
  }

  const receiptUri = await resolveReceiptUri(file, receipt);

  const docRequest = new DocRequest({
    uuid: randomUUID(),
    docType,
    receiptNumber,
    requestBy: citizenId,
    sendTo: resolveSendTo(citizen, sendTo),
    receipt: receiptUri,
  });

  await docRequest.save();

  return docRequest;
};

const buildCreationView = (docRequest) => {
  return {
    uuid: docRequest.uuid,
    status: docRequest.status,
    receipt: docRequest.receipt,
    createdAt: docRequest.createdAt,
  };
};

const listRequestsByCitizenId = async (citizenId) => {
  return DocRequest.find({ requestBy: citizenId });
};

const applyUpdate = (docRequest, updates) => {
  const allowed = ["status", "processedBy", "rejectionReason"];

  for (const key of allowed) {
    if (updates[key] !== undefined) {
      docRequest[key] = updates[key];
    }
  }

  return docRequest;
};

const updateRequest = async (requestId, updates) => {
  const docRequest = await DocRequest.findById(requestId);
  if (!docRequest) {
    fail("Document request not found", 404);
  }

  applyUpdate(docRequest, updates);

  await docRequest.save();

  return docRequest;
};

const deleteRequest = async (requestId) => {
  const docRequest = await DocRequest.findByIdAndDelete(requestId);
  if (!docRequest) {
    fail("Document request not found", 404);
  }
  return docRequest;
};

export { createRequest, buildCreationView, listRequests, listAllRequests, listRequestsByCitizenId, updateRequest, deleteRequest };
