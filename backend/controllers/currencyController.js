const { Op } = require("sequelize");
const Currency = require("../models/currency");

const normalizePayload = (payload) => ({
  codigo: typeof payload.codigo === "string" ? payload.codigo.trim().toUpperCase() : payload.codigo,
  nombre: typeof payload.nombre === "string" ? payload.nombre.trim() : payload.nombre,
  simbolo: typeof payload.simbolo === "string" ? payload.simbolo.trim() : payload.simbolo,
  tasa_cambio: payload.tasa_cambio,
  es_default: payload.es_default,
});

const validatePayload = async (payload, currentId = null, partial = false) => {
  const errors = [];
  const data = normalizePayload(payload);

  // En actualizaciones parciales, solo validamos campos presentes
  const isPresent = (field) => payload[field] !== undefined;

  if (!partial || isPresent("codigo")) {
    if (!data.codigo || data.codigo.length !== 3) {
      errors.push("El código debe tener exactamente 3 caracteres.");
    }
  }

  if (!partial || isPresent("nombre")) {
    if (!data.nombre) {
      errors.push("El campo nombre es obligatorio.");
    }
  }

  if (!partial || isPresent("simbolo")) {
    if (!data.simbolo) {
      errors.push("El campo símbolo es obligatorio.");
    }
  }

  if (isPresent("tasa_cambio")) {
    const tasa = Number(data.tasa_cambio);
    if (Number.isNaN(tasa) || tasa < 0) {
      errors.push("La tasa de cambio debe ser un número mayor o igual a cero.");
    } else {
      data.tasa_cambio = tasa;
    }
  }

  if (data.codigo) {
    const where = currentId ? { codigo: data.codigo, id: { [Op.ne]: currentId } } : { codigo: data.codigo };
    const existing = await Currency.findOne({ where });
    if (existing) errors.push("Ya existe una moneda con ese código.");
  }

  return { errors, data };
};

const getAll = async (req, res) => {
  try {
    const currencies = await Currency.findAll({ order: [["es_default", "DESC"], ["codigo", "ASC"]] });
    res.json(currencies);
  } catch (error) {
    res.status(500).json({ message: "No se pudieron obtener las monedas.", error: error.message });
  }
};

const getById = async (req, res) => {
  try {
    const currency = await Currency.findByPk(req.params.id);
    if (!currency) return res.status(404).json({ message: "Moneda no encontrada." });
    res.json(currency);
  } catch (error) {
    res.status(500).json({ message: "No se pudo obtener la moneda.", error: error.message });
  }
};

const create = async (req, res) => {
  try {
    const { errors, data } = await validatePayload(req.body);
    if (errors.length > 0) return res.status(400).json({ message: "Datos inválidos.", errors });
    if (data.es_default) {
      await Currency.update({ es_default: false }, { where: {} });
    }
    const currency = await Currency.create(data);
    res.status(201).json(currency);
  } catch (error) {
    res.status(500).json({ message: "No se pudo crear la moneda.", error: error.message });
  }
};

const update = async (req, res) => {
  try {
    const currency = await Currency.findByPk(req.params.id);
    if (!currency) return res.status(404).json({ message: "Moneda no encontrada." });
    // Permitir actualizaciones parciales (ej: solo es_default)
    const partial = Object.keys(req.body).length < 5;
    const { errors, data } = await validatePayload(req.body, currency.id, partial);
    if (errors.length > 0) return res.status(400).json({ message: "Datos inválidos.", errors });
    if (data.es_default) {
      await Currency.update({ es_default: false }, { where: { id: { [Op.ne]: currency.id } } });
    }
    await currency.update(data);
    res.json(currency);
  } catch (error) {
    res.status(500).json({ message: "No se pudo actualizar la moneda.", error: error.message });
  }
};

const remove = async (req, res) => {
  try {
    const currency = await Currency.findByPk(req.params.id);
    if (!currency) return res.status(404).json({ message: "Moneda no encontrada." });
    if (currency.es_default) {
      return res.status(409).json({ message: "No se puede eliminar la moneda predeterminada." });
    }
    await currency.destroy();
    res.json({ message: "Moneda eliminada correctamente." });
  } catch (error) {
    res.status(500).json({ message: "No se pudo eliminar la moneda.", error: error.message });
  }
};

module.exports = { getAll, getById, create, update, remove };