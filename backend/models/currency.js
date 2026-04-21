const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const Currency = sequelize.define(
  "Currency",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    codigo: {
      type: DataTypes.STRING(3),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true,
        len: [3, 3],
      },
    },
    nombre: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    simbolo: {
      type: DataTypes.STRING(5),
      allowNull: false,
    },
    tasa_cambio: {
      type: DataTypes.DECIMAL(14, 6),
      allowNull: false,
      defaultValue: 1.0,
      validate: {
        min: 0,
      },
    },
    es_default: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    tableName: "currencies",
    timestamps: true,
    createdAt: "fecha_creacion",
    updatedAt: "fecha_ultima_actualizacion",
  }
);

module.exports = Currency;