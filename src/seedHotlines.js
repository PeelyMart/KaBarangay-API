import "dotenv/config";
import mongoose from "mongoose";
import Hotline from "./models/hotline.js";

const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/kabarangay";

const defaultHotlines = [
  {
    category: "PANGGABING TANOD",
    title: "Barangay Tanod Outpost",
    description:
      "24/7 barangay patrol, community disturbance, at agarang panggabing saklolo sa bawat purok.",
    badgeText: "Bgy Desk",
    numberLabel: "Direktang Numero:",
    number: "8-700-112",
    iconKey: "tanod",
    displayOrder: 1,
  },
  {
    category: "MEDIKAL AT AMBULANSYA",
    title: "Bgy Health Center & EMU",
    description:
      "First aid, ambulansya, panganganak, at agarang medikal na tulong para sa mga residente.",
    badgeText: "Medikal",
    numberLabel: "Linya ng Sentro:",
    number: "+63 917 823 4109",
    iconKey: "medical",
    displayOrder: 2,
  },
  {
    category: "PAMATAY-SUNOG",
    title: "BFP Substation (Sunog)",
    description:
      "Alerto sa sunog, chemical spills, vehicular rescue, at technical extraction operations.",
    badgeText: "BFP 160",
    numberLabel: "Pambansang Hotline:",
    number: "160 • 02-8426-0219",
    iconKey: "fire",
    displayOrder: 3,
  },
  {
    category: "PULISYA AT KAAYUSAN",
    title: "PNP Police Precinct",
    description:
      "Krimen, malubhang aksidente, banta sa buhay, at agarang pagpapatupad ng batas.",
    badgeText: "PNP 911",
    numberLabel: "Estasyon / Hotline:",
    number: "911 • 117",
    iconKey: "police",
    displayOrder: 4,
  },
  {
    category: "KALAMIDAD AT RESCUE",
    title: "BDRRMC Disaster Desk",
    description:
      "Baha, bagyo, lindol, evacuation assistance, at rescue operations sa panahon ng sakuna.",
    badgeText: "BDRRMC",
    numberLabel: "Operasyon Desk:",
    number: "+63 918 554 2091",
    iconKey: "disaster",
    displayOrder: 5,
  },
];

const seed = async () => {
  try {
    await mongoose.connect(mongoUri);
    await Hotline.deleteMany({});
    const inserted = await Hotline.insertMany(defaultHotlines);
    console.log(`Seeded ${inserted.length} hotlines into MongoDB.`);
  } catch (err) {
    console.error("Failed to seed hotlines:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();