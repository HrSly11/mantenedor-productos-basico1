const PDFDocument = require("pdfkit");

const BRAND = "#2563eb";
const DARK = "#0f172a";
const MUTED = "#64748b";
const BORDER = "#cbd5e1";
const LIGHT = "#eff6ff";
const DANGER = "#dc2626";
const PIE_COLORS = ["#2563eb", "#16a34a", "#7c3aed", "#ea580c", "#0891b2", "#e11d48"];

const formatCurrency = (value, symbol = "S/") => `${symbol} ${Number(value || 0).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const formatDate = () => new Date().toLocaleString("es-PE");

// Función para truncar texto largo según ancho disponible
const truncateText = (doc, text, maxWidth) => {
  if (!text) return "";
  const str = String(text);
  const textWidth = doc.widthOfString(str);
  if (textWidth <= maxWidth) return str;

  // Probar con ellipsis
  let truncated = str;
  while (truncated.length > 0 && doc.widthOfString(truncated + "...") > maxWidth) {
    truncated = truncated.slice(0, -1);
  }
  return truncated + "...";
};

const createDocument = () => {
  const doc = new PDFDocument({ size: "A4", margin: 40 });
  const buffers = [];
  doc.on("data", (chunk) => buffers.push(chunk));

  return {
    doc,
    promise: new Promise((resolve, reject) => {
      doc.on("end", () => resolve(Buffer.concat(buffers)));
      doc.on("error", reject);
    }),
  };
};

const drawHeader = (doc, title, subtitle) => {
  doc.save();
  doc.roundedRect(40, 30, 515, 76, 14).fill(BRAND);
  doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(22).text("SGP", 58, 48, { continued: true });
  doc.fontSize(20).text("  Sistema de Gestion de Productos", { lineBreak: false });
  doc.font("Helvetica").fontSize(10).text("Aplicacion interna para control de inventarios", 58, 74);
  doc.font("Helvetica-Bold").fontSize(17).text(title, 40, 124);
  doc.font("Helvetica").fontSize(10).fillColor(MUTED).text(subtitle, 40, 145, { width: 360 });
  doc.text(`Fecha de emision: ${formatDate()}`, 395, 145, { width: 160, align: "right" });
  doc.restore();
};

const ensureSpace = (doc, currentY, requiredHeight) => {
  if (currentY + requiredHeight <= 780) {
    return currentY;
  }
  doc.addPage();
  return 40;
};

const drawSectionTitle = (doc, title, y) => {
  doc.fillColor(DARK).font("Helvetica-Bold").fontSize(13).text(title, 40, y);
  doc.moveTo(40, y + 18).lineTo(555, y + 18).strokeColor(BORDER).lineWidth(1).stroke();
  return y + 28;
};

const drawKpiCard = (doc, x, y, width, label, value) => {
  // Primero calcular dimensiones del texto
  doc.font("Helvetica-Bold").fontSize(12);
  const maxWidth = width - 20;
  const textWidth = doc.widthOfString(value);

  let fontSize, textY, allowWrap;

  if (textWidth > maxWidth * 2.5) {
    // Texto muy largo: fuente pequeña + truncar
    fontSize = 9;
    textY = y + 26;
    allowWrap = true;
    value = truncateText(doc, value, maxWidth * 2);
  } else if (textWidth > maxWidth) {
    // Texto mediano: 2 líneas con fuente normal
    fontSize = 11;
    textY = y + 26;
    allowWrap = true;
  } else {
    // Texto corto: una línea, fuente grande
    fontSize = 14;
    textY = y + 28;
    allowWrap = false;
  }

  // Dibujar card
  doc.roundedRect(x, y, width, 58, 10).fillAndStroke(LIGHT, BORDER);

  // Dibujar label
  doc.fillColor(MUTED).font("Helvetica-Bold").fontSize(8).text(label.toUpperCase(), x + 10, y + 10, { width: maxWidth });

  // Dibujar valor
  doc.fillColor(DARK).font("Helvetica-Bold").fontSize(fontSize).text(value, x + 10, textY, {
    width: maxWidth,
    lineBreak: allowWrap,
    height: allowWrap ? 30 : undefined,
  });
};

const drawTable = (doc, columns, rows, startY, rowHeight = 26) => {
  let y = startY;
  const headerHeight = 24;
  const tableWidth = columns.reduce((total, column) => total + column.width, 0);

  const drawHeaderRow = () => {
    doc.rect(40, y, tableWidth, headerHeight).fill(BRAND);
    let x = 40;
    columns.forEach((column) => {
      doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(8).text(column.label, x + 6, y + 7, {
        width: column.width - 12,
        align: column.align || "left",
      });
      x += column.width;
    });
    y += headerHeight;
  };

  drawHeaderRow();

  rows.forEach((row, index) => {
    y = ensureSpace(doc, y, rowHeight + 10);
    if (y === 40) {
      drawHeaderRow();
    }

    doc.rect(40, y, tableWidth, rowHeight).fill(index % 2 === 0 ? "#ffffff" : "#f8fafc");
    doc.rect(40, y, tableWidth, rowHeight).strokeColor(BORDER).lineWidth(0.5).stroke();

    let x = 40;
    columns.forEach((column) => {
      const text = String(row[column.key] ?? "");
      const maxTextWidth = column.width - 12;
      // Usar Helvetica para medir correctamente
      doc.font("Helvetica").fontSize(8);
      const displayText = truncateText(doc, text, maxTextWidth);

      doc.fillColor(DARK).font("Helvetica").fontSize(8).text(displayText, x + 6, y + 8, {
        width: maxTextWidth,
        align: column.align || "left",
        lineBreak: false,
        ellipsis: false,
      });
      x += column.width;
    });

    y += rowHeight;
  });

  return y;
};

const drawBarChart = (doc, data, y) => {
  let currentY = drawSectionTitle(doc, "Grafico de barras: top 10 categorias", y);
  const chartX = 40;
  const chartY = currentY + 6;
  const chartWidth = 515;
  const barHeight = 16;
  const gap = 10;
  const maxValue = Math.max(...data.map((item) => item.cantidad), 1);

  data.forEach((item, index) => {
    const top = chartY + index * (barHeight + gap);
    const labelWidth = 150;
    const usableWidth = chartWidth - labelWidth - 40;
    const valueWidth = Math.max((item.cantidad / maxValue) * usableWidth, 6);

    doc.font("Helvetica").fontSize(9);
    const labelText = truncateText(doc, item.categoria, labelWidth - 12);
    doc.fillColor(DARK).font("Helvetica").fontSize(9).text(labelText, chartX, top + 3, { width: labelWidth - 12 });
    doc.roundedRect(chartX + labelWidth, top, usableWidth, barHeight, 6).fillAndStroke("#e2e8f0", BORDER);
    doc.roundedRect(chartX + labelWidth, top, valueWidth, barHeight, 6).fill(BRAND);
    doc.fillColor(DARK).font("Helvetica-Bold").fontSize(9).text(String(item.cantidad), chartX + labelWidth + usableWidth + 8, top + 3, { width: 30, align: "right" });
  });

  return chartY + data.length * (barHeight + gap) + 10;
};

const drawDistributionLegend = (doc, data, y, currencySymbol = "S/") => {
  let currentY = drawSectionTitle(doc, "Grafico de pastel: distribucion de valor por categoria", y);
  const totalValue = data.reduce((sum, item) => sum + Number(item.valor || 0), 0) || 1;

  data.slice(0, 6).forEach((item, index) => {
    const top = currentY + index * 24;
    const percent = ((Number(item.valor || 0) / totalValue) * 100).toFixed(1);
    const color = PIE_COLORS[index % PIE_COLORS.length];

    doc.circle(52, top + 8, 6).fill(color);
    doc.font("Helvetica-Bold").fontSize(9);
    const catText = truncateText(doc, item.categoria, 170);
    doc.fillColor(DARK).font("Helvetica-Bold").fontSize(9).text(catText, 66, top + 1, { width: 180 });
    doc.fillColor(MUTED).font("Helvetica").fontSize(9).text(`${formatCurrency(item.valor, currencySymbol)} (${percent}%)`, 255, top + 1, { width: 180 });
    doc.roundedRect(420, top + 1, 110, 12, 6).fillAndStroke("#e2e8f0", BORDER);
    doc.roundedRect(420, top + 1, Math.max((Number(item.valor || 0) / totalValue) * 110, 4), 12, 6).fill(color);
  });

  return currentY + Math.min(data.length, 6) * 24 + 12;
};

const generateInventoryReport = async (products, categoria) => {
  const { doc, promise } = createDocument();
  drawHeader(doc, "Listado del Inventario Actual", `Filtro aplicado: ${categoria === "todas" ? "Todas las categorias" : categoria}`);

  // Obtener símbolo de moneda del primer producto (todos usan la misma moneda predeterminada)
  const currencySymbol = products[0]?.moneda_simbolo || "S/";

  const rows = products.map((product) => ({
    sku: product.sku,
    nombre: product.nombre,
    stock_actual: product.stock_actual,
    valor_total: formatCurrency(product.valor_total, currencySymbol),
  }));

  const columns = [
    { key: "sku", label: "SKU", width: 90 },
    { key: "nombre", label: "Nombre", width: 245 },
    { key: "stock_actual", label: "Stock actual", width: 80, align: "center" },
    { key: "valor_total", label: "Valor total", width: 100, align: "right" },
  ];

  let y = drawSectionTitle(doc, "Detalle del inventario", 180);
  y = drawTable(doc, columns, rows, y);

  const total = products.reduce((sum, product) => sum + Number(product.valor_total || 0), 0);
  y += 18;
  doc.roundedRect(40, y, 515, 40, 10).fillAndStroke(LIGHT, BORDER);
  doc.fillColor(MUTED).font("Helvetica-Bold").fontSize(9).text("VALOR TOTAL DEL INVENTARIO FILTRADO", 52, y + 10);
  doc.fillColor(DARK).font("Helvetica-Bold").fontSize(16).text(formatCurrency(total, currencySymbol), 52, y + 22);

  doc.end();
  return promise;
};

const generateAnalysisReport = async (stats, currencySymbol = "S/") => {
  const { doc, promise } = createDocument();
  drawHeader(doc, "Analisis de Inventario y Bajo Stock", "Resumen gerencial para seguimiento operativo y toma de decisiones.");

  const top = 184;
  drawKpiCard(doc, 40, top, 122, "Total productos", String(stats.totalProductos));
  drawKpiCard(doc, 171, top, 122, "Valor inventario", formatCurrency(stats.valorTotalInventario, currencySymbol));
  drawKpiCard(doc, 302, top, 122, "Bajo stock", String(stats.productosBajoStock));
  drawKpiCard(doc, 433, top, 122, "Mas valioso", stats.productoMasValioso ? stats.productoMasValioso.nombre : "Sin datos");

  let y = 266;
  y = drawBarChart(doc, stats.topCategorias, y);
  y = ensureSpace(doc, y, 210);
  y = drawDistributionLegend(doc, stats.distribucionValor, y + 8, currencySymbol);
  y = ensureSpace(doc, y, 220);
  y = drawSectionTitle(doc, "Tabla de productos por reordenar", y + 8);

  const reorderColumns = [
    { key: "sku", label: "SKU", width: 75 },
    { key: "nombre", label: "Nombre", width: 205 },
    { key: "stock_actual", label: "Stock actual", width: 70, align: "center" },
    { key: "stock_minimo", label: "Stock minimo", width: 80, align: "center" },
    { key: "proveedor", label: "Proveedor", width: 85 },
  ];

  const reorderRows = stats.tablaReorden.length
    ? stats.tablaReorden
    : [{ sku: "-", nombre: "No hay productos por reordenar", stock_actual: "-", stock_minimo: "-", proveedor: "-" }];

  drawTable(doc, reorderColumns, reorderRows, y);

  if (stats.tablaReorden.length > 0) {
    doc.fillColor(DANGER).font("Helvetica").fontSize(9).text("Nota: estos productos requieren atencion prioritaria para evitar quiebres de stock.", 40, 760);
  }

  doc.end();
  return promise;
};

module.exports = {
  generateInventoryReport,
  generateAnalysisReport,
};
