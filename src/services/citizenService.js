import Citizen from "../models/citizen.js";

const fail = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  throw error;
};

const buildCitizenView = (citizen) => {
  return {
    _id: citizen._id,
    firstName: citizen.firstName,
    lastName: citizen.lastName,
    email: citizen.email,
    isActive: citizen.isActive,
    isVerified: citizen.isVerified,
    idPath: citizen.idPath,
    createdAt: citizen.createdAt,
  };
};

const listAllCitizens = async () => {
  const citizens = await Citizen.find().sort({ createdAt: -1 });
  return citizens.map(buildCitizenView);
};

const findCitizen = async (citizenId) => {
  const citizen = await Citizen.findById(citizenId);
  if (!citizen) {
    fail("Citizen not found", 404);
  }
  return citizen;
};

const applyUpdate = (citizen, updates) => {
  const allowed = ["isVerified", "isActive"];

  for (const key of allowed) {
    if (updates[key] !== undefined) {
      citizen[key] = updates[key];
    }
  }

  return citizen;
};

const updateCitizen = async (citizenId, updates) => {
  const citizen = await findCitizen(citizenId);

  applyUpdate(citizen, updates);

  await citizen.save();

  return buildCitizenView(citizen);
};

export { listAllCitizens, findCitizen, updateCitizen };
