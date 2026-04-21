const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const Category = require("./category");
const Currency = require("./currency");

const Product = sequelize.define(
  "Product",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    sku: { type: DataTypes.STRING(100), allowNull: false, unique: true, validate: { notEmpty: true } },
    nombre: { type: DataTypes.STRING(255), allowNull: false, validate: { notEmpty: true } },
    descripcion: { type: DataTypes.TEXT, allowNull: true },
    categoria_id: { type: DataTypes.INTEGER, allowNull: false },
    precio_compra: { type: DataTypes.DECIMAL(14, 4), allowNull: false, validate: { min: 0 } },
    precio_venta: { type: DataTypes.DECIMAL(14, 4), allowNull: false, validate: { min: 0 } },
    stock_actual: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, validate: { min: 0 } },
    stock_minimo: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, validate: { min: 0 } },
    proveedor: { type: DataTypes.STRING(255), allowNull: false, validate: { notEmpty: true } },
    currency_id: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  },
  { tableName: "products", timestamps: true, createdAt: "fecha_creacion", updatedAt: "fecha_ultima_actualizacion" }
);

Category.hasMany(Product, { foreignKey: "categoria_id", as: "productos" });
Product.belongsTo(Category, { foreignKey: "categoria_id", as: "categoria" });
Currency.hasMany(Product, { foreignKey: "currency_id", as: "productos" });
Product.belongsTo(Currency, { foreignKey: "currency_id", as: "currency" });

module.exports = Product;