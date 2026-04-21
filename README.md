# Sistema de Gestion de Productos

Aplicacion web cliente-servidor para PYMES que permite administrar inventarios, consultar indicadores y generar reportes PDF de inventario y bajo stock.

## Arquitectura

- `frontend/`: cliente React con paginas, componentes reutilizables, CSS Modules y graficos en Recharts.
- `backend/`: API REST en Express con Sequelize para PostgreSQL, validaciones y generacion PDF con `pdfkit`.
- `database/`: script SQL para inicializar la base y cargar datos semilla.

### Flujo de datos

1. El usuario interactua con React desde el navegador.
2. El frontend consulta la REST API del backend mediante Axios.
3. Express delega la logica al controlador y al servicio de reportes.
4. Sequelize persiste y consulta los datos en PostgreSQL.
5. El backend construye los reportes PDF y los entrega como archivos descargables.

## Estructura

```text
project-root/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   └── productController.js
│   ├── models/
│   │   └── product.js
│   ├── routes/
│   │   ├── products.js
│   │   └── reports.js
│   ├── services/
│   │   └── reportService.js
│   ├── utils/
│   │   └── pdfGenerator.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Charts/
│   │   │   ├── Dashboard/
│   │   │   ├── Layout/
│   │   │   ├── ProductForm/
│   │   │   ├── ProductTable/
│   │   │   └── Reports/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Products.jsx
│   │   │   └── Reports.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── index.css
│   │   └── index.js
│   ├── .env.example
│   └── package.json
├── database/
│   └── init.sql
└── README.md
```

## Instrucciones de ejecucion

### 1. Base de datos

```bash
psql -U postgres -f database/init.sql
```

Alternativa sin `psql` en PATH:

```bash
cd backend
npm install
npm run db:create
npm run seed
```

### 2. Backend

```bash
cd backend
copy .env.example .env
npm install
npm run db:create
npm run dev
```

Variables de entorno del backend:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=productos_db
DB_USER=postgres
DB_PASS=12345
DB_ADMIN_DB=postgres
DATABASE_URL=
DB_SSL=false
DB_SSL_REJECT_UNAUTHORIZED=false
DB_POOL_MAX=12
DB_POOL_MIN=0
DB_POOL_ACQUIRE=30000
DB_POOL_IDLE=10000
```

### 3. Frontend

```bash
cd frontend
copy .env.example .env
npm install
npm start
```

Variables de entorno del frontend:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Endpoints principales

- `GET /api/products`: listado paginado y ordenable con filtros `search`, `categoria`, `page`, `limit`, `sortBy`, `sortOrder`.
- `POST /api/products`: crea un producto con validaciones de negocio.
- `PUT /api/products/:id`: actualiza un producto.
- `DELETE /api/products/:id`: elimina un producto.
- `GET /api/products/stats`: metricas y tablas del dashboard.
- `GET /api/products/categorias`: categorias unicas.
- `GET /api/reports/inventario?categoria=todas`: genera el PDF operacional.
- `GET /api/reports/analisis`: genera el PDF gerencial.

## Optimizaciones aplicadas

- El dashboard usa agregaciones SQL en PostgreSQL en lugar de cargar todos los productos a memoria del backend.
- Se crean indices para `categoria`, `fecha_ultima_actualizacion`, reorden (`stock_actual`, `stock_minimo`) y busquedas por texto.
- Si el motor permite `pg_trgm`, se habilitan indices GIN para acelerar filtros `ILIKE` por nombre, SKU y categoria.
- La configuracion soporta `DATABASE_URL` y SSL para migrar luego a una base de datos en linea sin reescribir la aplicacion.
- El frontend aplica debounce en la busqueda para reducir llamadas innecesarias al backend.

## Diagramas Mermaid

### Arquitectura

```mermaid
flowchart LR
    U[Usuario en Navegador] --> F[Frontend React]
    F -->|HTTP JSON| B[Backend Express REST API]
    B --> C[Product Controller]
    C --> S[Report Service]
    C --> M[Sequelize Model Product]
    S --> P[PDF Generator]
    M --> D[(PostgreSQL)]
    P --> U
```

### Modelo de datos

```mermaid
erDiagram
    PRODUCTS {
        int id PK
        string sku UK
        string nombre
        string descripcion
        string categoria
        decimal precio_compra
        decimal precio_venta
        int stock_actual
        int stock_minimo
        string proveedor
        datetime fecha_creacion
        datetime fecha_ultima_actualizacion
    }
```

## Notas tecnicas

- Sequelize se usa porque simplifica validaciones, sincronizacion del modelo y acceso a PostgreSQL desde Node.js.
- Se eligio una arquitectura modular para separar configuracion, rutas, controladores, servicios y utilidades.
- En frontend se usa React con componentes desacoplados y CSS Modules para mantener un diseno moderno y facil de mantener.
- Los reportes PDF se generan en el backend para centralizar la logica y evitar exponer datos sensibles al cliente.
- Para entornos locales sin `psql`, se agregaron scripts Node.js que crean la base y cargan datos semilla usando el driver `pg`.
