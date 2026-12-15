
require("dotenv").config();

const app = require("./app");
const { port } = require("./config/env");
const { connectDatabase } = require("./config/db");

async function startServer() {
  try {
    await connectDatabase();

    app.listen(port, () => {
      console.log(`Serveur démarré sur http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Échec du démarrage du serveur :", error.message);
    process.exit(1);
  }
}

startServer();
