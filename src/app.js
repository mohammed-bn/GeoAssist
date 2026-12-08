const express = require("express");
const routes = require("./routes");
const errorMiddleware = require("./middlewares/error.middleware");
const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(express.json());
app.use("/api", routes);
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.json({ message: "GeoAssist API" });
});

app.use(errorMiddleware);

module.exports = app;

