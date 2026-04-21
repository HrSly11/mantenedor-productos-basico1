const { Op } = require("sequelize");
const Category = require("../models/category");

const normalizePayload = (payload) => ({
  nombre: typeof payload.nombre === "string" ? payload.nombre.trim() : payload.nombre,
  descripcion: typeof payload.descripcion === "string" ? payload.descripcion.trim() || null : payload.descripcion,
});

const validatePayload = async (payload, currentId = null) => {
  const errors = [];
  const data = normalizePayload(payload);

  if (!data.nombre) {
    errors.push("El campo nombre es obligatorio.");
  } else {
    const where = currentId ? { nombre: data.nombre, id: { [Op.ne]: currentId } } : { nombre: data.nombre };
    const existing = await Category.findOne({ where });
    if (existing) {
      errors.push("Ya existe una categoría con ese nombre.");
    }
  }

  return { errors, data };
};

const getAll = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const offset = (Math.max(Number(page), 1) - 1) * Math.min(Number(limit), 100);
    const { count, rows } = await Category.findAndCountAll({
      order: [["nombre", "ASC"]],
      limit: Number(limit),
      offset,
    });
    res.json({ data: rows, meta: { total: count, page: Number(page), limit: Number(limit) } });
  } catch (error) {
    res.status(500).json({ message: "No se pudieron obtener las categorías.", error: error.message });
  }
};

const getById = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.status(404).json({ message: "Categoría no encontrada." });
    res.json(category);
  } catch (error) {
    res.status(500).json({ message: "No se pudo obtener la categoría.", error: error.message });
  }
};

const create = async (req, res) => {
  try {
    const { errors, data } = await validatePayload(req.body);
    if (errors.length > 0) return res.status(400).json({ message: "Datos inválidos.", errors });
    const category = await Category.create(data);
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: "No se pudo crear la categoría.", error: error.message });
  }
};

const update = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.status(404).json({ message: "Categoría no encontrada." });
    const { errors, data } = await validatePayload(req.body, category.id);
    if (errors.length > 0) return res.status(400).json({ message: "Datos inválidos.", errors });
    await category.update(data);
    res.json(category);
  } catch (error) {
    res.status(500).json({ message: "No se pudo actualizar la categoría.", error: error.message });
  }
};

const remove = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.status(404).json({ message: "Categoría no encontrada." });
    await category.destroy();
    res.json({ message: "Categoría eliminada correctamente." });
  } catch (error) {
    if (error.name === "SequelizeForeignKeyConstraintError") {
      return res.status(409).json({ message: "No se puede eliminar la categoría porque tiene productos asociados." });
    }
    res.status(500).json({ message: "No se pudo eliminar la categoría.", error: error.message });
  }
};

module.exports = { getAll, getById, create, update, remove };