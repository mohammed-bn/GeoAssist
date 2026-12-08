
require("dotenv").config();

const app = require("./app");
const { port } = require("./config/env");
const { connectDatabase } = require("./config/db");

async function startServer() {
  try {
    await connectDatabase();

    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
