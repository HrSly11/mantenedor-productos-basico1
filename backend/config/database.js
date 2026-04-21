const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const { Sequelize } = require("sequelize");

const isTruthy = (value) => ["1", "true", "yes", "on"].includes(String(value || "").toLowerCase());

const getBaseConfig = () => {
  const sslEnabled = isTruthy(process.env.DB_SSL);
  const rejectUnauthorized = isTruthy(process.env.DB_SSL_REJECT_UNAUTHORIZED);

  return {
    dialect: "postgres",
    logging: false,
    pool: {
      max: Number(process.env.DB_POOL_MAX || 12),
      min: Number(process.env.DB_POOL_MIN || 0),
      acquire: Number(process.env.DB_POOL_ACQUIRE || 30000),
      idle: Number(process.env.DB_POOL_IDLE || 10000),
    },
    dialectOptions: sslEnabled
      ? {
          ssl: {
            require: true,
            rejectUnauthorized,
          },
        }
      : undefined,
  };
};

const baseConfig = getBaseConfig();

const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, baseConfig)
  : new Sequelize(process.env.DB_NAME || "productos_db", process.env.DB_USER || "postgres", process.env.DB_PASS || "postgres", {
      ...baseConfig,
      host: process.env.DB_HOST || "localhost",
      port: Number(process.env.DB_PORT || 5432),
    });

const connectDatabase = async () => {
  await sequelize.authenticate();
  return sequelize;
};

const runStatements = async (statements) => {
  for (const statement of statements) {
    await sequelize.query(statement);
  }
};

const hasColumn = async (tableName, columnName) => {
  const result = await sequelize.query(
    `
      SELECT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = :tableName
          AND column_name = :columnName
      ) AS "exists"
    `,
    {
      replacements: { tableName, columnName },
      plain: true,
    }
  );
  return Boolean(result?.exists);
};

const ensureSchemaEvolution = async () => {
  await runStatements([
    `
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(100) UNIQUE NOT NULL,
        descripcion TEXT,
        fecha_creacion TIMESTAMP NOT NULL DEFAULT NOW(),
        fecha_ultima_actualizacion TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `,
    `
      CREATE TABLE IF NOT EXISTS currencies (
        id SERIAL PRIMARY KEY,
        codigo VARCHAR(3) UNIQUE NOT NULL,
        nombre VARCHAR(50) NOT NULL,
        simbolo VARCHAR(5) NOT NULL,
        tasa_cambio DECIMAL(14, 6) NOT NULL DEFAULT 1,
        es_default BOOLEAN NOT NULL DEFAULT false,
        fecha_creacion TIMESTAMP NOT NULL DEFAULT NOW(),
        fecha_ultima_actualizacion TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `,
    `
      INSERT INTO currencies (codigo, nombre, simbolo, tasa_cambio, es_default, fecha_creacion, fecha_ultima_actualizacion)
      VALUES
        ('PEN', 'Sol Peruano', 'S/', 1.0, true, NOW(), NOW()),
        ('USD', 'Dolar Estadounidense', '$', 3.75, false, NOW(), NOW()),
        ('EUR', 'Euro', '€', 4.05, false, NOW(), NOW())
      ON CONFLICT (codigo) DO NOTHING
    `,
    `
      UPDATE currencies
      SET es_default = true
      WHERE id = (
        SELECT id FROM currencies
        ORDER BY (codigo = 'PEN') DESC, id ASC
        LIMIT 1
      )
      AND NOT EXISTS (SELECT 1 FROM currencies WHERE es_default = true)
    `,
  ]);

  const hasCategoriaId = await hasColumn("products", "categoria_id");
  const hasCurrencyId = await hasColumn("products", "currency_id");

  if (!hasCategoriaId) {
    await sequelize.query("ALTER TABLE products ADD COLUMN categoria_id INTEGER");
  }

  if (!hasCurrencyId) {
    await sequelize.query("ALTER TABLE products ADD COLUMN currency_id INTEGER");
  }

  const hasLegacyCategoria = await hasColumn("products", "categoria");
  if (hasLegacyCategoria) {
    await sequelize.query(
      `
        INSERT INTO categories (nombre, fecha_creacion, fecha_ultima_actualizacion)
        SELECT DISTINCT TRIM(categoria), NOW(), NOW()
        FROM products
        WHERE categoria IS NOT NULL AND TRIM(categoria) <> ''
        ON CONFLICT (nombre) DO NOTHING
      `
    );
    await sequelize.query(
      `
        UPDATE products p
        SET categoria_id = c.id
        FROM categories c
        WHERE p.categoria_id IS NULL
          AND c.nombre = TRIM(p.categoria)
      `
    );

    await sequelize.query("ALTER TABLE products ALTER COLUMN categoria DROP NOT NULL");
  }

  await sequelize.query(
    `
      UPDATE products
      SET currency_id = COALESCE(currency_id, (
        SELECT id FROM currencies WHERE es_default = true ORDER BY id ASC LIMIT 1
      ))
      WHERE currency_id IS NULL
    `
  );

  await runStatements([
    "ALTER TABLE products ALTER COLUMN categoria_id SET NOT NULL",
    "ALTER TABLE products ALTER COLUMN currency_id SET NOT NULL",
    `
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'products_categoria_fk'
        ) THEN
          ALTER TABLE products
          ADD CONSTRAINT products_categoria_fk
          FOREIGN KEY (categoria_id) REFERENCES categories(id);
        END IF;
      END
      $$;
    `,
    `
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'products_currency_fk'
        ) THEN
          ALTER TABLE products
          ADD CONSTRAINT products_currency_fk
          FOREIGN KEY (currency_id) REFERENCES currencies(id);
        END IF;
      END
      $$;
    `,
  ]);
};

const ensurePerformanceObjects = async () => {
  await ensureSchemaEvolution();

  const performanceStatements = [
    "CREATE INDEX IF NOT EXISTS idx_products_reorder ON products (stock_actual, stock_minimo)",
    "CREATE INDEX IF NOT EXISTS idx_products_updated_at ON products (fecha_ultima_actualizacion DESC)",
    "CREATE INDEX IF NOT EXISTS idx_products_nombre_lower ON products (LOWER(nombre))",
    "CREATE INDEX IF NOT EXISTS idx_products_sku_lower ON products (LOWER(sku))",
    "CREATE UNIQUE INDEX IF NOT EXISTS idx_products_sku_upper_unique ON products (UPPER(sku))",
    "CREATE INDEX IF NOT EXISTS idx_products_categoria_id ON products (categoria_id)",
    "CREATE INDEX IF NOT EXISTS idx_products_currency_id ON products (currency_id)",
  ];
  await runStatements(performanceStatements);

  if (await hasColumn("products", "categoria")) {
    await sequelize.query("CREATE INDEX IF NOT EXISTS idx_products_categoria ON products (categoria)");
  }

  try {
    await sequelize.query("CREATE EXTENSION IF NOT EXISTS pg_trgm");
    const trigramStatements = [
      "CREATE INDEX IF NOT EXISTS idx_products_nombre_trgm ON products USING gin (nombre gin_trgm_ops)",
      "CREATE INDEX IF NOT EXISTS idx_products_sku_trgm ON products USING gin (sku gin_trgm_ops)",
    ];
    if (await hasColumn("products", "categoria")) {
      trigramStatements.push("CREATE INDEX IF NOT EXISTS idx_products_categoria_trgm ON products USING gin (categoria gin_trgm_ops)");
    }
    await runStatements(trigramStatements);
  } catch (error) {
    console.warn("No fue posible habilitar los indices pg_trgm. Se continua con indices base.", error.message);
  }
};

module.exports = {
  sequelize,
  connectDatabase,
  ensurePerformanceObjects,
};
