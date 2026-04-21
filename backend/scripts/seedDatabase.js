const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const { connectDatabase, ensurePerformanceObjects, sequelize } = require("../config/database");
const Category = require("../models/category");
const Currency = require("../models/currency");
const Product = require("../models/product");

const categories = [
  { nombre: "Electronica", descripcion: "Dispositivos y equipos electrónicos" },
  { nombre: "Perifericos", descripcion: "Accesorios y periféricos de computadora" },
  { nombre: "Mobiliario", descripcion: "Muebles de oficina y hogar" },
  { nombre: "Oficina", descripcion: "Suministros y materiales de oficina" },
  { nombre: "Audio", descripcion: "Equipos de audio y sonido" },
  { nombre: "Almacenamiento", descripcion: "Dispositivos de almacenamiento" },
  { nombre: "Redes", descripcion: "Equipos de red y conectividad" },
];

const currencies = [
  { codigo: "PEN", nombre: "Sol Peruano", simbolo: "S/", tasa_cambio: 1.0, es_default: true },
  { codigo: "USD", nombre: "Dolar Estadounidense", simbolo: "$", tasa_cambio: 3.75, es_default: false },
  { codigo: "EUR", nombre: "Euro", simbolo: "€", tasa_cambio: 4.05, es_default: false },
];

const products = [
  { sku: "SKU-00001", nombre: "Laptop Dell Inspiron 15", descripcion: "Laptop empresarial de 15 pulgadas", categoria: "Electronica", precio_compra: 2500.0, precio_venta: 3200.0, stock_actual: 15, stock_minimo: 5, proveedor: "Tech Distribuciones SAC", currency: "PEN" },
  { sku: "SKU-00002", nombre: "Mouse Inalambrico Logitech", descripcion: "Mouse ergonómico con receptor USB", categoria: "Perifericos", precio_compra: 45.0, precio_venta: 79.9, stock_actual: 50, stock_minimo: 10, proveedor: "Importaciones TechPeru", currency: "PEN" },
  { sku: "SKU-00003", nombre: "Teclado Mecanico Redragon", descripcion: "Teclado mecánico RGB", categoria: "Perifericos", precio_compra: 120.0, precio_venta: 189.9, stock_actual: 8, stock_minimo: 10, proveedor: "GamerStore Peru", currency: "PEN" },
  { sku: "SKU-00004", nombre: "Monitor LG 24", descripcion: "Monitor Full HD IPS", categoria: "Electronica", precio_compra: 650.0, precio_venta: 899.0, stock_actual: 20, stock_minimo: 5, proveedor: "Tech Distribuciones SAC", currency: "PEN" },
  { sku: "SKU-00005", nombre: "Silla Ergonomica", descripcion: "Silla con soporte lumbar ajustable", categoria: "Mobiliario", precio_compra: 350.0, precio_venta: 550.0, stock_actual: 3, stock_minimo: 5, proveedor: "Muebles Corporativos SRL", currency: "PEN" },
  { sku: "SKU-00006", nombre: "Papel Bond A4", descripcion: "Resma de papel bond 500 hojas", categoria: "Oficina", precio_compra: 12.0, precio_venta: 18.5, stock_actual: 200, stock_minimo: 50, proveedor: "Papelera Central SA", currency: "PEN" },
  { sku: "SKU-00007", nombre: "Impresora HP LaserJet", descripcion: "Impresora láser monocromática", categoria: "Electronica", precio_compra: 800.0, precio_venta: 1150.0, stock_actual: 7, stock_minimo: 3, proveedor: "HP Distribuciones", currency: "PEN" },
  { sku: "SKU-00008", nombre: "Audifonos Sony WH-1000XM5", descripcion: "Audífonos con cancelación de ruido", categoria: "Audio", precio_compra: 750.0, precio_venta: 1100.0, stock_actual: 6, stock_minimo: 3, proveedor: "Sony Peru SAC", currency: "PEN" },
  { sku: "SKU-00009", nombre: "SSD Interno 1TB", descripcion: "Unidad SSD SATA 1TB", categoria: "Almacenamiento", precio_compra: 220.0, precio_venta: 320.0, stock_actual: 4, stock_minimo: 5, proveedor: "Samsung Peru", currency: "PEN" },
  { sku: "SKU-00010", nombre: "Router Wi-Fi AX3000", descripcion: "Router dual band WiFi 6", categoria: "Redes", precio_compra: 280.0, precio_venta: 420.0, stock_actual: 9, stock_minimo: 4, proveedor: "TP-Link Distribuciones", currency: "PEN" },
];

const seedDatabase = async () => {
  await connectDatabase();
  await sequelize.sync();
  await ensurePerformanceObjects();

  if ((await Category.count()) > 0) {
    console.log("La base de datos ya tiene datos. No se volvió a sembrar.");
    return;
  }

  const [catRows, curRows] = await Promise.all([
    Category.bulkCreate(categories),
    Currency.bulkCreate(currencies),
  ]);

  const catMap = Object.fromEntries(catRows.map((c) => [c.nombre, c.id]));
  const curMap = Object.fromEntries(curRows.map((c) => [c.codigo, c.id]));

  const productRows = products.map((p) => ({
    ...p,
    categoria_id: catMap[p.categoria],
    currency_id: curMap[p.currency],
  }));

  await Product.bulkCreate(productRows);
  console.log(`${products.length} productos, ${categories.length} categorías y ${currencies.length} monedas insertados.`);
};

seedDatabase()
  .catch((error) => {
    console.error("No se pudo sembrar la base de datos:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await sequelize.close().catch(() => undefined);
  });