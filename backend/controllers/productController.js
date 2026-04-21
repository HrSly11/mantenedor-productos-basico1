const { Op } = require("sequelize");
const Product = require("../models/product");
const Category = require("../models/category");
const Currency = require("../models/currency");
const { buildWhereClause } = require("../services/reportService");

const allowedSortFields = new Set([
  "id", "sku", "nombre", "precio_compra", "precio_venta",
  "stock_actual", "stock_minimo", "proveedor",
  "fecha_creacion", "fecha_ultima_actualizacion",
  "categoria_id",
]);

const numericFields = ["precio_compra", "precio_venta", "stock_actual", "stock_minimo", "categoria_id", "currency_id"];
const requiredFields = ["nombre", "categoria_id", "precio_compra", "precio_venta", "stock_actual", "stock_minimo", "proveedor", "currency_id"];

const normalizePayload = (payload) => ({
  sku: typeof payload.sku === "string" ? payload.sku.trim().toUpperCase() : payload.sku,
  nombre: typeof payload.nombre === "string" ? payload.nombre.trim() : payload.nombre,
  descripcion: typeof payload.descripcion === "string" ? payload.descripcion.trim() || null : payload.descripcion,
  categoria_id: payload.categoria_id,
  precio_compra: payload.precio_compra,
  precio_venta: payload.precio_venta,
  stock_actual: payload.stock_actual,
  stock_minimo: payload.stock_minimo,
  proveedor: typeof payload.proveedor === "string" ? payload.proveedor.trim() : payload.proveedor,
  currency_id: payload.currency_id,
});

const validatePayload = async (payload, currentId = null, partial = false) => {
  const errors = [];
  const data = normalizePayload(payload);
  const providedFields = Object.entries(data).filter(([, value]) => value !== undefined);

  if (partial && providedFields.length === 0) {
    errors.push("Debe enviar al menos un campo para actualizar.");
  }

  if (!partial) {
    requiredFields.forEach((field) => {
      if (data[field] === undefined || data[field] === null || data[field] === "") {
        errors.push(`El campo ${field} es obligatorio.`);
      }
    });
  }

  if (data.categoria_id !== undefined && data.categoria_id !== null && data.categoria_id !== "") {
    const catId = Number(data.categoria_id);
    if (Number.isNaN(catId) || catId < 1) {
      errors.push("El campo categoria_id debe ser un número entero positivo.");
    } else {
      const category = await Category.findByPk(catId);
      if (!category) errors.push("La categoría seleccionada no existe.");
      data.categoria_id = catId;
    }
  }

  if (data.currency_id !== undefined && data.currency_id !== null && data.currency_id !== "") {
    const curId = Number(data.currency_id);
    if (Number.isNaN(curId) || curId < 1) {
      errors.push("El campo currency_id debe ser un número entero positivo.");
    } else {
      const currency = await Currency.findByPk(curId);
      if (!currency) errors.push("La moneda seleccionada no existe.");
      data.currency_id = curId;
    }
  }

  ["sku", "nombre", "proveedor"].forEach((field) => {
    if (data[field] !== undefined && !String(data[field] || "").trim()) {
      errors.push(`El campo ${field} no puede estar vacío.`);
    }
  });

  numericFields.forEach((field) => {
    if (["categoria_id", "currency_id"].includes(field)) return;
    if (data[field] !== undefined && data[field] !== null && data[field] !== "") {
      const numericValue = Number(data[field]);
      if (Number.isNaN(numericValue)) {
        errors.push(`El campo ${field} debe ser numérico.`);
        return;
      }
      if (numericValue < 0) {
        errors.push(`El campo ${field} debe ser mayor o igual a cero.`);
      }
      if (["stock_actual", "stock_minimo"].includes(field) && !Number.isInteger(numericValue)) {
        errors.push(`El campo ${field} debe ser un entero.`);
      }
      data[field] = numericValue;
    }
  });

  if (
    data.precio_compra !== undefined &&
    data.precio_venta !== undefined &&
    !Number.isNaN(Number(data.precio_compra)) &&
    !Number.isNaN(Number(data.precio_venta)) &&
    Number(data.precio_venta) < Number(data.precio_compra)
  ) {
    errors.push("El precio de venta no debe ser menor al precio de compra.");
  }

  if (data.sku) {
    const skuWhere = currentId ? { sku: data.sku, id: { [Op.ne]: currentId } } : { sku: data.sku };
    const existing = await Product.findOne({ where: skuWhere });
    if (existing) errors.push("El SKU ya existe.");
  }

  return { errors, data };
};

const generateSku = async () => {
  const count = await Product.count();
  return `SKU-${String(count + 1).padStart(5, "0")}`;
};

const parsePagination = (query) => {
  const page = Math.max(Number.parseInt(query.page || 1, 10), 1);
  const limit = Math.min(Math.max(Number.parseInt(query.limit || 10, 10), 1), 100);
  return { page, limit, offset: (page - 1) * limit };
};

const parseSorting = (query) => {
  const sortBy = allowedSortFields.has(query.sortBy) ? query.sortBy : "nombre";
  const sortOrder = String(query.sortOrder || "ASC").toUpperCase() === "DESC" ? "DESC" : "ASC";
  return { sortBy, sortOrder };
};

const getAllProducts = async (req, res) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { sortBy, sortOrder } = parseSorting(req.query);
    const where = buildWhereClause(req.query);
    const { count, rows } = await Product.findAndCountAll({
      where,
      limit,
      offset,
      order: [[sortBy, sortOrder]],
      include: [
        { model: Category, as: "categoria", attributes: ["id", "nombre"] },
        { model: Currency, as: "currency", attributes: ["id", "codigo", "simbolo"] },
      ],
    });
    res.json({
      data: rows,
      meta: { total: count, page, limit, totalPages: Math.max(Math.ceil(count / limit), 1), sortBy, sortOrder },
    });
  } catch (error) {
    res.status(500).json({ message: "No se pudieron obtener los productos.", error: error.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [
        { model: Category, as: "categoria", attributes: ["id", "nombre"] },
        { model: Currency, as: "currency", attributes: ["id", "codigo", "simbolo"] },
      ],
    });
    if (!product) return res.status(404).json({ message: "Producto no encontrado." });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: "No se pudo obtener el producto.", error: error.message });
  }
};

const createProduct = async (req, res) => {
  try {
    let { errors, data } = await validatePayload(req.body);
    if (errors.length > 0) return res.status(400).json({ message: "Datos inválidos.", errors });
    if (!data.sku || !data.sku.trim()) {
      data.sku = await generateSku();
    }
    const product = await Product.create(data);
    const full = await Product.findByPk(product.id, {
      include: [
        { model: Category, as: "categoria", attributes: ["id", "nombre"] },
        { model: Currency, as: "currency", attributes: ["id", "codigo", "simbolo"] },
      ],
    });
    res.status(201).json(full);
  } catch (error) {
    res.status(500).json({ message: "No se pudo crear el producto.", error: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ message: "Producto no encontrado." });
    const { errors, data } = await validatePayload(req.body, product.id, true);
    if (errors.length > 0) return res.status(400).json({ message: "Datos inválidos.", errors });
    await product.update(data);
    const full = await Product.findByPk(product.id, {
      include: [
        { model: Category, as: "categoria", attributes: ["id", "nombre"] },
        { model: Currency, as: "currency", attributes: ["id", "codigo", "simbolo"] },
      ],
    });
    res.json(full);
  } catch (error) {
    res.status(500).json({ message: "No se pudo actualizar el producto.", error: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ message: "Producto no encontrado." });
    await product.destroy();
    res.json({ message: "Producto eliminado correctamente." });
  } catch (error) {
    res.status(500).json({ message: "No se pudo eliminar el producto.", error: error.message });
  }
};

const getDashboardMetrics = async (_req, res) => {
  try {
    const { getDashboardStats } = require("../services/reportService");
    const stats = await getDashboardStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: "No se pudieron obtener las métricas.", error: error.message });
  }
};

const getCategoryList = async (_req, res) => {
  try {
    const { getCategorias } = require("../services/reportService");
    const categories = await getCategorias();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: "No se pudieron obtener las categorías.", error: error.message });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getDashboardMetrics,
  getCategoryList,
};
