require("dotenv").config({
  path: require("path").resolve(__dirname, "../../.env"),
});

const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const { connectDatabase } = require("../config/db");
const User = require("../models/User");
const Site = require("../models/Site");
const Secteur = require("../models/Secteur");
const Intervention = require("../models/Intervention");
const { upsertSecteurs } = require("./seedSecteur");
const { INTERVENTION_STATUS } = require("../constants/intervention");

const demoPassword = process.env.SEED_DEMO_PASSWORD || "GeoAssistDemo123!";

const clientData = [
  { name: "Client Atlas", emailAddress: "client.atlas@geoassist.local", role: "client" },
  { name: "Client Souss", emailAddress: "client.souss@geoassist.local", role: "client" },
  { name: "Client Tamraght", emailAddress: "client.tamraght@geoassist.local", role: "client" },
  { name: "Client Dakhla", emailAddress: "client.dakhla@geoassist.local", role: "client" },
  { name: "Client Tifelt", emailAddress: "client.tifelt@geoassist.local", role: "client" },
  { name: "Client Hay Salam", emailAddress: "client.haysalam@geoassist.local", role: "client" },
  { name: "Client Anza", emailAddress: "client.anza@geoassist.local", role: "client" },
  { name: "Client Tilila", emailAddress: "client.tilila@geoassist.local", role: "client" },
  { name: "Client Founty", emailAddress: "client.founty@geoassist.local", role: "client" },
  { name: "Client Tassila", emailAddress: "client.tassila@geoassist.local", role: "client" },
];

const technicianData = [
  {
    name: "Technicien Agadir",
    emailAddress: "technicien.agadir@geoassist.local",
    role: "technicien",
    disponibilite: false,
    geoPoint: { type: "Point", coordinates: [-9.583, 30.421] },
  },
  {
    name: "Technicien Inezgane",
    emailAddress: "technicien.inezgane@geoassist.local",
    role: "technicien",
    disponibilite: false,
    geoPoint: { type: "Point", coordinates: [-9.546, 30.356] },
  },
  {
    name: "Technicien Ait Melloul",
    emailAddress: "technicien.aitmelloul@geoassist.local",
    role: "technicien",
    disponibilite: true,
    geoPoint: { type: "Point", coordinates: [-9.504, 30.339] },
  },
  {
    name: "Technicien Bensergao",
    emailAddress: "technicien.bensergao@geoassist.local",
    role: "technicien",
    disponibilite: true,
    geoPoint: { type: "Point", coordinates: [-9.569, 30.389] },
  },
  {
    name: "Technicien Dchira",
    emailAddress: "technicien.dchira@geoassist.local",
    role: "technicien",
    disponibilite: false,
    geoPoint: { type: "Point", coordinates: [-9.528, 30.375] },
  },
  {
    name: "Technicien Tamraght",
    emailAddress: "technicien.tamraght@geoassist.local",
    role: "technicien",
    disponibilite: true,
    geoPoint: { type: "Point", coordinates: [-9.679, 30.506] },
  },
  {
    name: "Technicien Anza",
    emailAddress: "technicien.anza@geoassist.local",
    role: "technicien",
    disponibilite: true,
    geoPoint: { type: "Point", coordinates: [-9.607, 30.438] },
  },
  {
    name: "Technicien Tilila",
    emailAddress: "technicien.tilila@geoassist.local",
    role: "technicien",
    disponibilite: true,
    geoPoint: { type: "Point", coordinates: [-9.559, 30.407] },
  },
  {
    name: "Technicien Founty",
    emailAddress: "technicien.founty@geoassist.local",
    role: "technicien",
    disponibilite: true,
    geoPoint: { type: "Point", coordinates: [-9.625, 30.405] },
  },
  {
    name: "Technicien Tassila",
    emailAddress: "technicien.tassila@geoassist.local",
    role: "technicien",
    disponibilite: true,
    geoPoint: { type: "Point", coordinates: [-9.551, 30.371] },
  },
];

const siteData = [
  { name: "Atelier Agadir", address: "Centre, Agadir", client: 0, secteur: "AGADIR", coordinates: [-9.583, 30.421] },
  { name: "Depot Inezgane", address: "Centre, Inezgane", client: 0, secteur: "INZEGANE", coordinates: [-9.546, 30.356] },
  { name: "Usine Ait Melloul", address: "Zone industrielle, Ait Melloul", client: 0, secteur: "AIT_MELLOUL", coordinates: [-9.504, 30.339] },
  { name: "Bureau Bensergao", address: "Bensergao, Agadir", client: 1, secteur: "BENSERGAO", coordinates: [-9.569, 30.389] },
  { name: "Clinique Dchira", address: "Centre, Dchira", client: 1, secteur: "DCHIRA", coordinates: [-9.528, 30.375] },
  { name: "Magasin Agadir", address: "Talborjt, Agadir", client: 1, secteur: "AGADIR", coordinates: [-9.59, 30.418] },
  { name: "Hotel Tamraght", address: "Tamraght, Agadir", client: 2, secteur: "AGADIR", coordinates: [-9.679, 30.506] },
  { name: "Residence Anza", address: "Anza, Agadir", client: 3, secteur: "AGADIR", coordinates: [-9.607, 30.438] },
  { name: "Complexe Tilila", address: "Tilila, Agadir", client: 4, secteur: "BENSERGAO", coordinates: [-9.559, 30.407] },
  { name: "Centre Founty", address: "Founty, Agadir", client: 5, secteur: "AGADIR", coordinates: [-9.625, 30.405] },
];

const interventionData = [
  { site: 0, client: 0, status: INTERVENTION_STATUS.OPEN },
  { site: 1, client: 0, status: INTERVENTION_STATUS.OPEN },
  { site: 2, client: 0, status: INTERVENTION_STATUS.OPEN },
  { site: 3, client: 1, status: INTERVENTION_STATUS.OPEN },
  { site: 2, client: 2, status: INTERVENTION_STATUS.ASSIGNED, technician: 2 },
  { site: 4, client: 3, status: INTERVENTION_STATUS.IN_PROGRESS, technician: 3 },
  { site: 6, client: 4, status: INTERVENTION_STATUS.COMPLETED, technician: 4, durationMinutes: 30 },
  { site: 7, client: 5, status: INTERVENTION_STATUS.COMPLETED, technician: 5, durationMinutes: 90 },
  { site: 8, client: 6, status: INTERVENTION_STATUS.COMPLETED, technician: 6, durationMinutes: 45 },
  { site: 9, client: 7, status: INTERVENTION_STATUS.COMPLETED, technician: 7, durationMinutes: 60 },
];

async function seedUsers(data) {
  const password = await bcrypt.hash(demoPassword, 10);
  const users = [];

  for (const [index, userData] of data.entries()) {
    const now = new Date();
    try {
      const user = await User.findOneAndUpdate(
        { emailAddress: userData.emailAddress },
        {
          $set: {
            ...userData,
            ...(userData.role === "technicien"
              ? { positionUpdatedAt: now }
              : { geoPoint: null, positionUpdatedAt: null }),
          },
          $setOnInsert: { password },
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        }
      );
      users[index] = user;
    } catch (error) {
      throw new Error(`Échec du seed pour ${userData.emailAddress}: ${error.message}`);
    }
  }

  return users;
}

async function seedSites(clients) {
  const sites = [];

  for (const [index, data] of siteData.entries()) {
    const secteur = await Secteur.findOne({ code: data.secteur });
    const site = await Site.findOneAndUpdate(
      { user: clients[data.client]._id, name: data.name },
      {
        $set: {
          name: data.name,
          address: data.address,
          user: clients[data.client]._id,
          secteur: secteur._id,
          geoPoint: { type: "Point", coordinates: data.coordinates },
        },
      },
      { new: true, upsert: true, runValidators: true }
    );
    sites[index] = site;
  }

  return sites;
}

async function seedInterventions(clients, technicians, sites) {
  const now = new Date();

  for (const [index, data] of interventionData.entries()) {
    const site = sites[data.site];
    const title = `Intervention de démonstration ${String(index + 1).padStart(2, "0")}`;
    const filter = {
      title,
      createdBy: clients[data.client]._id,
      site: site._id,
    };
    const existing = await Intervention.findOne(filter).select("createdAt");
    const createdAt = existing
      ? existing.createdAt
      : new Date(now.getTime() - (index + 1) * 86400000);
    const assignmentDate = data.technician === undefined
      ? null
      : new Date(createdAt.getTime() + 5 * 60000);
    const startingDate =
      data.status === INTERVENTION_STATUS.IN_PROGRESS ||
      data.status === INTERVENTION_STATUS.COMPLETED
        ? new Date(createdAt.getTime() + 10 * 60000)
        : null;
    const endingDate = data.status === INTERVENTION_STATUS.COMPLETED
      ? new Date(startingDate.getTime() + data.durationMinutes * 60000)
      : null;

    const history = [{
      status: INTERVENTION_STATUS.OPEN,
      actor: clients[data.client]._id,
      date: createdAt,
    }];

    if (assignmentDate) {
      history.push({
        status: INTERVENTION_STATUS.ASSIGNED,
        actor: technicians[data.technician]._id,
        date: assignmentDate,
      });
    }
    if (startingDate) {
      history.push({
        status: INTERVENTION_STATUS.IN_PROGRESS,
        actor: technicians[data.technician]._id,
        date: startingDate,
      });
    }
    if (endingDate) {
      history.push({
        status: INTERVENTION_STATUS.COMPLETED,
        actor: technicians[data.technician]._id,
        date: endingDate,
      });
    }

    const record = {
      title,
      description: `Demande de maintenance de démonstration pour ${site.name}.`,
      createdBy: clients[data.client]._id,
      site: site._id,
      secteur: site.secteur,
      location: site.geoPoint,
      assignedTechnicien: data.technician === undefined
        ? null
        : technicians[data.technician]._id,
      status: data.status,
      assignmentDate,
      startingDate,
      endingDate,
      history,
    };

    if (existing) {
      await Intervention.findOneAndUpdate(
        filter,
        { $set: record },
        { new: true, runValidators: true }
      );
    } else {
      await Intervention.create({ ...record, createdAt });
    }
  }
}

async function seedDemo() {
  try {
    await connectDatabase();
    await upsertSecteurs(Secteur);
    const clients = await seedUsers(clientData);
    const technicians = await seedUsers(technicianData);
    const sites = await seedSites(clients);
    await seedInterventions(clients, technicians, sites);

    console.log("Données de démonstration ajoutées : 10 clients, 10 techniciens, 5 secteurs, 10 sites et 10 interventions.");
    console.log(`Mot de passe des comptes de démonstration : ${demoPassword}`);
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  seedDemo().catch((error) => {
    console.error("Échec de l’initialisation des données de démonstration :", error.message);
    process.exitCode = 1;
  });
}

module.exports = { seedDemo };
