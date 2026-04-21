const express = require("express");
const { getDashboardStats, getInventoryReportData } = require("../services/reportService");
const { generateInventoryReport, generateAnalysisReport } = require("../utils/pdfGenerator");

const router = express.Router();

router.get("/inventario", async (req, res) => {
  try {
    const categoria = req.query.categoria || "todas";
    const inventoryData = await getInventoryReportData(categoria);
    const pdfBuffer = await generateInventoryReport(inventoryData, categoria);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="listado-inventario-actual.pdf"');
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ message: "No se pudo generar el reporte operacional.", error: error.message });
  }
});

router.get("/analisis", async (_req, res) => {
  try {
    const stats = await getDashboardStats();
    const pdfBuffer = await generateAnalysisReport(stats, stats.moneda_simbolo);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="analisis-inventario-bajo-stock.pdf"');
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ message: "No se pudo generar el reporte de gestion.", error: error.message });
  }
});

module.exports = router;
