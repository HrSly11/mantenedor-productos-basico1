﻿const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });
const cors = require("cors");
const express = require("express");
const { connectDatabase, ensurePerformanceObjects, sequelize } = require("./config/database");
const productRoutes = require("./routes/products");
const reportRoutes = require("./routes/reports");
const categoryRoutes = require("./routes/categories");
const currencyRoutes = require("./routes/currencies");
require("./models/product");
require("./models/category");
require("./models/currency");

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/products", productRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/currencies", currencyRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: "Ruta no encontrada." });
});

app.use((error, _req, res, _next) => {
  res.status(500).json({ message: "Error interno del servidor.", error: error.message });
});

const startServer = async () => {
  try {
    await connectDatabase();
    await sequelize.sync();
    await ensurePerformanceObjects();
    app.listen(PORT, () => {
      console.log(`Backend ejecutandose en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("No fue posible iniciar el backend:", error.message);
    process.exit(1);
  }
};

startServer();