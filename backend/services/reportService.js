const { Op, QueryTypes, fn, col } = require("sequelize");
const { sequelize } = require("../config/database");
const Product = require("../models/product");
const Category = require("../models/category");
const Currency = require("../models/currency");

const toNumber = (value) => Number.parseFloat(value || 0);
const toInteger = (value) => Number.parseInt(value || 0, 10) || 0;

const buildWhereClause = ({ categoria, search }) => {
  const where = {};
  const normalizedCategory = typeof categoria === "string" ? categoria.trim() : categoria;
  const normalizedSearch = typeof search === "string" ? search.trim() : "";

  if (normalizedCategory && normalizedCategory !== "todas") {
    where["$categoria.nombre$"] = normalizedCategory;
  }

  if (normalizedSearch) {
    where[Op.or] = [
      { nombre: { [Op.iLike]: `%${normalizedSearch}%` } },
      { sku: { [Op.iLike]: `%${normalizedSearch}%` } },
      { "$categoria.nombre$": { [Op.iLike]: `%${normalizedSearch}%` } },
    ];
  }

  return where;
};

const buildDashboardStats = (products) => {
  const normalized = products.map((product) => ({
    ...product,
    precio_compra: toNumber(product.precio_compra),
    precio_venta: toNumber(product.precio_venta),
    stock_actual: Number.parseInt(product.stock_actual, 10) || 0,
    stock_minimo: Number.parseInt(product.stock_minimo, 10) || 0,
  }));

  const totalProductos = normalized.length;
  const valorTotalInventario = normalized.reduce(
    (total, product) => total + product.stock_actual * product.precio_compra,
    0
  );
  const productosBajoStock = normalized.filter((product) => product.stock_actual < product.stock_minimo);

  const productoMasValioso = normalized.reduce((best, product) => {
    const valor = product.stock_actual * product.precio_compra;
    if (!best || valor > best.valor) {
      return {
        id: product.id,
        nombre: product.nombre,
        sku: product.sku,
        valor: Number(valor.toFixed(2)),
      };
    }
    return best;
  }, null);

  const categoryCounts = {};
  const categoryValues = {};

  normalized.forEach((product) => {
    const cat = product.categoria?.nombre || product.categoria_nombre || "Sin categoría";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    categoryValues[cat] = (categoryValues[cat] || 0) + product.stock_actual * product.precio_compra;
  });

  const topCategorias = Object.entries(categoryCounts)
    .map(([categoria, cantidad]) => ({ categoria, cantidad }))
    .sort((left, right) => right.cantidad - left.cantidad)
    .slice(0, 10);

  const distribucionValor = Object.entries(categoryValues)
    .map(([categoria, valor]) => ({ categoria, valor: Number(valor.toFixed(2)) }))
    .sort((left, right) => right.valor - left.valor);

  const tablaReorden = productosBajoStock
    .map((product) => ({
      id: product.id,
      sku: product.sku,
      nombre: product.nombre,
      stock_actual: product.stock_actual,
      stock_minimo: product.stock_minimo,
      proveedor: product.proveedor,
    }))
    .sort((left, right) => left.stock_actual - right.stock_actual);

  return {
    totalProductos,
    valorTotalInventario: Number(valorTotalInventario.toFixed(2)),
    productosBajoStock: productosBajoStock.length,
    productoMasValioso,
    topCategorias,
    distribucionValor,
    tablaReorden,
  };
};

const getDashboardStats = async () => {
  // Obtener moneda predeterminada
  const defaultCurrency = await Currency.findOne({ where: { es_default: true } });
  const defaultSymbol = defaultCurrency?.simbolo || "S/";
  const defaultTasa = toNumber(defaultCurrency?.tasa_cambio) || 1;

  // Obtener todos los productos con sus monedas para calcular valores convertidos
  const allProducts = await Product.findAll({
    include: [
      { model: Category, as: "categoria", attributes: ["id", "nombre"] },
      { model: Currency, as: "currency", attributes: ["id", "codigo", "simbolo", "tasa_cambio"] },
    ],
    attributes: ["id", "sku", "nombre", "precio_compra", "precio_venta", "stock_actual", "stock_minimo", "proveedor"],
  });

  // Función para convertir valor a moneda predeterminada
  // Fórmula: valor_default = valor_producto * (tasa_producto / tasa_default)
  // Ejemplo: $100 USD (tasa 3.7) a PEN (tasa 1) = 100 * (3.7 / 1) = S/ 370
  const convertirADefault = (valor, productCurrency) => {
    const productTasa = toNumber(productCurrency?.tasa_cambio) || 1;
    const factor = defaultTasa > 0 ? productTasa / defaultTasa : productTasa;
    return toNumber(valor) * factor;
  };

  // Calcular total de productos
  const totalProductos = allProducts.length;

  // Calcular productos con bajo stock
  const productosBajoStock = allProducts.filter((p) => toInteger(p.stock_actual) < toInteger(p.stock_minimo));

  // Calcular valor total del inventario (convertido a moneda predeterminada)
  const valorTotalInventario = allProducts.reduce((sum, p) => {
    const valorProducto = toNumber(p.precio_compra) * toInteger(p.stock_actual);
    return sum + convertirADefault(valorProducto, p.currency);
  }, 0);

  // Encontrar producto más valioso (con valor convertido)
  let productoMasValioso = null;
  let maxValor = 0;
  allProducts.forEach((p) => {
    const valor = toNumber(p.precio_compra) * toInteger(p.stock_actual);
    const valorConvertido = convertirADefault(valor, p.currency);
    if (valorConvertido > maxValor) {
      maxValor = valorConvertido;
      productoMasValioso = {
        id: p.id,
        sku: p.sku,
        nombre: p.nombre,
        valor: Number(valorConvertido.toFixed(2)),
      };
    }
  });

  // Top categorías por cantidad (no necesita conversión)
  const categoryCounts = {};
  allProducts.forEach((p) => {
    const cat = p.categoria?.nombre || "Sin categoría";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });
  const topCategorias = Object.entries(categoryCounts)
    .map(([categoria, cantidad]) => ({ categoria, cantidad }))
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, 10);

  // Distribución de valor por categoría (convertido)
  const categoryValues = {};
  allProducts.forEach((p) => {
    const cat = p.categoria?.nombre || "Sin categoría";
    const valor = toNumber(p.precio_compra) * toInteger(p.stock_actual);
    const valorConvertido = convertirADefault(valor, p.currency);
    categoryValues[cat] = (categoryValues[cat] || 0) + valorConvertido;
  });
  const distribucionValor = Object.entries(categoryValues)
    .map(([categoria, valor]) => ({ categoria, valor: Number(valor.toFixed(2)) }))
    .sort((a, b) => b.valor - a.valor);

  // Tabla de reorden
  const tablaReorden = productosBajoStock
    .map((p) => ({
      id: p.id,
      sku: p.sku,
      nombre: p.nombre,
      stock_actual: toInteger(p.stock_actual),
      stock_minimo: toInteger(p.stock_minimo),
      proveedor: p.proveedor,
    }))
    .sort((a, b) => (a.stock_minimo - a.stock_actual) - (b.stock_minimo - b.stock_actual));

  return {
    totalProductos,
    valorTotalInventario: Number(valorTotalInventario.toFixed(2)),
    productosBajoStock: productosBajoStock.length,
    productoMasValioso,
    topCategorias,
    distribucionValor,
    tablaReorden,
    moneda_simbolo: defaultSymbol,
    moneda_codigo: defaultCurrency?.codigo || "PEN",
    moneda_tasa: defaultTasa,
  };
};

const getInventoryReportData = async (categoria = "todas") => {
  const where = buildWhereClause({ categoria, search: "" });
  const products = await Product.findAll({
    where,
    include: [
      { model: Category, as: "categoria", attributes: ["id", "nombre"] },
      { model: Currency, as: "currency", attributes: ["id", "codigo", "nombre", "simbolo", "tasa_cambio", "es_default"] },
    ],
    order: [[sequelize.col("nombre"), "ASC"]],
    attributes: [
      "id", "sku", "nombre", "descripcion",
      "precio_compra", "precio_venta",
      "stock_actual", "stock_minimo",
      "proveedor", "fecha_creacion", "fecha_ultima_actualizacion",
      [sequelize.col("categoria.nombre"), "categoria_nombre"],
    ],
  });

  // Obtener moneda predeterminada
  const defaultCurrency = await Currency.findOne({ where: { es_default: true } });
  const defaultSymbol = defaultCurrency?.simbolo || "S/";
  const defaultTasa = toNumber(defaultCurrency?.tasa_cambio) || 1;

  return products.map((product) => {
    const plain = product.get({ plain: true });
    const productTasa = toNumber(plain.currency?.tasa_cambio) || 1;

    // Convertir precios a moneda predeterminada
    // Fórmula: valor_default = valor_producto * (tasa_producto / tasa_default)
    // Ejemplo: $100 USD (tasa 3.7) a PEN (tasa 1) = 100 * (3.7 / 1) = S/ 370
    const conversionFactor = defaultTasa > 0 ? productTasa / defaultTasa : productTasa;

    const precioCompraDefault = toNumber(plain.precio_compra) * conversionFactor;
    const precioVentaDefault = toNumber(plain.precio_venta) * conversionFactor;
    // Usar precio_compra para valor_total para coincidir con dashboard
    const valorTotal = precioCompraDefault * toInteger(plain.stock_actual);

    return {
      ...plain,
      precio_compra: precioCompraDefault,
      precio_venta: precioVentaDefault,
      valor_total: valorTotal,
      moneda_simbolo: defaultSymbol,
      moneda_codigo: defaultCurrency?.codigo || "PEN",
    };
  });
};

const getCategorias = async () => {
  const rows = await Category.findAll({
    attributes: ["id", "nombre"],
    order: [["nombre", "ASC"]],
    raw: true,
  });
  return rows.map((row) => ({ id: row.id, nombre: row.nombre }));
};

module.exports = {
  buildWhereClause,
  buildDashboardStats,
  getDashboardStats,
  getInventoryReportData,
  getCategorias,
};
