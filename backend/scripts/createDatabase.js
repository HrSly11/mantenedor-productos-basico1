const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const { Client } = require("pg");

const isTruthy = (value) => ["1", "true", "yes", "on"].includes(String(value || "").toLowerCase());
const quoteIdentifier = (identifier) => `"${String(identifier).replace(/"/g, "\"\"")}"`;

const adminDatabase = process.env.DB_ADMIN_DB || "postgres";
const targetDatabase = process.env.DB_NAME || "productos_db";
const sslEnabled = isTruthy(process.env.DB_SSL);
const rejectUnauthorized = isTruthy(process.env.DB_SSL_REJECT_UNAUTHORIZED);

const client = new Client({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASS || "postgres",
  database: adminDatabase,
  ssl: sslEnabled
    ? {
        require: true,
        rejectUnauthorized,
      }
    : undefined,
});

const createDatabase = async () => {
  await client.connect();
  const result = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [targetDatabase]);

  if (result.rowCount > 0) {
    console.log(`La base de datos ${targetDatabase} ya existe.`);
    return;
  }

  await client.query(`CREATE DATABASE ${quoteIdentifier(targetDatabase)}`);
  console.log(`Base de datos ${targetDatabase} creada correctamente.`);
};

createDatabase()
  .catch((error) => {
    console.error("No se pudo crear la base de datos:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await client.end().catch(() => undefined);
  });
