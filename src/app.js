const express = require("express");
const cors = require("cors");
const errorMiddleware = require("./middlewares/error.middleware");
const authRoutes = require("./routes/auth.routes");
const siteRoutes = require("./routes/site.routes");
const secteurRoutes = require("./routes/secteur.routes");
const interventionRoutes = require("./routes/intervention.routes");
const technicienRoutes = require("./routes/technicien.routes");
const statisticsRoutes = require("./routes/statistics.routes");

const app = express();
const allowedOrigins = (process.env.FRONTEND_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/sites", siteRoutes);
app.use("/api/secteurs", secteurRoutes);
app.use("/api/interventions", interventionRoutes);
app.use("/api/techniciens", technicienRoutes);
app.use("/api/statistiques", statisticsRoutes);

app.get("/", (req, res) => {
  res.json({ message: "API GeoAssist opérationnelle." });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "La ressource demandée est introuvable.",
  });
});

app.use(errorMiddleware);

module.exports = app;

