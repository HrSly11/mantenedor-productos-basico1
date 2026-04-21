CREATE DATABASE productos_db;

\c productos_db;

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  sku VARCHAR(100) UNIQUE NOT NULL,
  nombre VARCHAR(255) NOT NULL,
  descripcion TEXT,
  categoria VARCHAR(100) NOT NULL,
  precio_compra DECIMAL(12, 2) NOT NULL CHECK (precio_compra >= 0),
  precio_venta DECIMAL(12, 2) NOT NULL CHECK (precio_venta >= 0),
  stock_actual INTEGER NOT NULL DEFAULT 0 CHECK (stock_actual >= 0),
  stock_minimo INTEGER NOT NULL DEFAULT 0 CHECK (stock_minimo >= 0),
  proveedor VARCHAR(255) NOT NULL,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT NOW(),
  fecha_ultima_actualizacion TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_categoria ON products (categoria);
CREATE INDEX IF NOT EXISTS idx_products_reorder ON products (stock_actual, stock_minimo);
CREATE INDEX IF NOT EXISTS idx_products_updated_at ON products (fecha_ultima_actualizacion DESC);
CREATE INDEX IF NOT EXISTS idx_products_nombre_lower ON products (LOWER(nombre));
CREATE INDEX IF NOT EXISTS idx_products_sku_lower ON products (LOWER(sku));
CREATE UNIQUE INDEX IF NOT EXISTS idx_products_sku_upper_unique ON products (UPPER(sku));

DO $$
BEGIN
  CREATE EXTENSION IF NOT EXISTS pg_trgm;
EXCEPTION
  WHEN insufficient_privilege THEN
    RAISE NOTICE 'No se pudo habilitar pg_trgm por privilegios insuficientes.';
END $$;

DO $$
BEGIN
  CREATE INDEX IF NOT EXISTS idx_products_nombre_trgm ON products USING gin (nombre gin_trgm_ops);
  CREATE INDEX IF NOT EXISTS idx_products_sku_trgm ON products USING gin (sku gin_trgm_ops);
  CREATE INDEX IF NOT EXISTS idx_products_categoria_trgm ON products USING gin (categoria gin_trgm_ops);
EXCEPTION
  WHEN undefined_object THEN
    RAISE NOTICE 'No se crearon indices trigram porque pg_trgm no esta disponible.';
END $$;

INSERT INTO products (sku, nombre, descripcion, categoria, precio_compra, precio_venta, stock_actual, stock_minimo, proveedor) VALUES
('SKU-001', 'Laptop Dell Inspiron 15', 'Laptop empresarial de 15 pulgadas', 'Electronica', 2500.00, 3200.00, 15, 5, 'Tech Distribuciones SAC'),
('SKU-002', 'Mouse Inalambrico Logitech', 'Mouse ergonomico con receptor USB', 'Perifericos', 45.00, 79.90, 50, 10, 'Importaciones TechPeru'),
('SKU-003', 'Teclado Mecanico Redragon', 'Teclado mecanico RGB', 'Perifericos', 120.00, 189.90, 8, 10, 'GamerStore Peru'),
('SKU-004', 'Monitor LG 24', 'Monitor Full HD IPS', 'Electronica', 650.00, 899.00, 20, 5, 'Tech Distribuciones SAC'),
('SKU-005', 'Silla Ergonomica', 'Silla con soporte lumbar ajustable', 'Mobiliario', 350.00, 550.00, 3, 5, 'Muebles Corporativos SRL'),
('SKU-006', 'Papel Bond A4', 'Resma de papel bond 500 hojas', 'Oficina', 12.00, 18.50, 200, 50, 'Papelera Central SA'),
('SKU-007', 'Impresora HP LaserJet', 'Impresora laser monocromatica', 'Electronica', 800.00, 1150.00, 7, 3, 'HP Distribuciones'),
('SKU-008', 'Audifonos Sony WH-1000XM5', 'Audifonos con cancelacion de ruido', 'Audio', 750.00, 1100.00, 6, 3, 'Sony Peru SAC'),
('SKU-009', 'SSD Interno 1TB', 'Unidad SSD SATA 1TB', 'Almacenamiento', 220.00, 320.00, 4, 5, 'Samsung Peru'),
('SKU-010', 'Router Wi-Fi AX3000', 'Router dual band WiFi 6', 'Redes', 280.00, 420.00, 9, 4, 'TP-Link Distribuciones');
