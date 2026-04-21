import React, { useEffect, useState } from "react";
import ProductForm from "../components/ProductForm/ProductForm";
import ProductTable from "../components/ProductTable/ProductTable";
import { createProduct, deleteProduct, getCategories, getAllCurrencies, getProducts, updateProduct } from "../services/api";

const SEARCH_DEBOUNCE_MS = 300;

function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0, limit: 10 });
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("todas");
  const [sortBy, setSortBy] = useState("nombre");
  const [sortOrder, setSortOrder] = useState("ASC");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const loadCategories = async () => {
    try {
      const response = await getCategories();
      setCategories(response.data);
    } catch (_error) {
      setCategories([]);
    }
  };

  const loadCurrencies = async () => {
    try {
      const response = await getAllCurrencies();
      setCurrencies(response.data);
    } catch (_error) {
      setCurrencies([]);
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setSearch(searchInput.trim());
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timeoutId);
  }, [searchInput]);

  const loadProducts = async (page = 1) => {
    try {
      setLoading(true);
      const response = await getProducts({ page, limit: meta.limit, search, categoria: category, sortBy, sortOrder });
      setProducts(response.data.data);
      setMeta(response.data.meta);
    } catch (error) {
      setMessage({ type: "error", text: error.response?.data?.message || "No se pudieron cargar los productos." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMessage({ type: "", text: "" });
    loadProducts(1);
  }, [search, category, sortBy, sortOrder]);

  useEffect(() => {
    loadCategories();
    loadCurrencies();
  }, []);

  const handleSave = async (payload) => {
    try {
      setSaving(true);
      setMessage({ type: "", text: "" });
      if (editingProduct) {
        await updateProduct(editingProduct.id, payload);
        setMessage({ type: "success", text: "Producto actualizado correctamente." });
      } else {
        await createProduct(payload);
        setMessage({ type: "success", text: "Producto creado correctamente." });
      }
      setFormOpen(false);
      setEditingProduct(null);
      await Promise.all([loadProducts(editingProduct ? meta.page : 1), loadCategories()]);
    } catch (error) {
      const errors = error.response?.data?.errors;
      setMessage({
        type: "error",
        text: Array.isArray(errors) ? errors.join(" ") : error.response?.data?.message || "No se pudo guardar el producto.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(`Esta seguro de eliminar el producto ${product.nombre}?`);
    if (!confirmed) {
      return;
    }

    try {
      await deleteProduct(product.id);
      const nextPage = products.length === 1 && meta.page > 1 ? meta.page - 1 : meta.page;
      setMessage({ type: "success", text: "Producto eliminado correctamente." });
      await Promise.all([loadProducts(nextPage), loadCategories()]);
    } catch (error) {
      setMessage({ type: "error", text: error.response?.data?.message || "No se pudo eliminar el producto." });
    }
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((current) => (current === "ASC" ? "DESC" : "ASC"));
      return;
    }
    setSortBy(field);
    setSortOrder("ASC");
  };

  return (
    <div style={{ display: "grid", gap: "24px" }}>
      {message.text ? (
        <div
          style={{
            background: message.type === "error"
              ? "linear-gradient(135deg, #FEE2E2 0%, #FFF7F7 100%)"
              : "linear-gradient(135deg, #DBEAFE 0%, #EFF6FF 100%)",
            color: message.type === "error" ? "#991B1B" : "#1D4ED8",
            padding: "16px 20px",
            borderRadius: "12px",
            border: `1px solid ${message.type === "error" ? "#FECACA" : "#BFDBFE"}`,
            fontWeight: 500,
            fontSize: "0.95rem"
          }}
        >
          {message.text}
        </div>
      ) : null}
      <section style={{
        background: "#ffffff",
        border: "1px solid #E2E8F0",
        borderRadius: "16px",
        padding: "24px",
        display: "grid",
        gap: "20px",
        boxShadow: "0 4px 16px rgba(67, 1, 84, 0.06)"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
          <div>
            <h3 style={{
              margin: 0,
              fontFamily: "'Fira Code', monospace",
              fontSize: "1.2rem",
              fontWeight: 600,
              color: "#440154"
            }}>Gestion de productos</h3>
            <p style={{ margin: "8px 0 0", color: "#64748B", fontSize: "0.95rem" }}>{meta.total} productos registrados</p>
          </div>
          <button
            type="button"
            onClick={() => { setEditingProduct(null); setFormOpen(true); }}
            style={{
              border: "none",
              borderRadius: "12px",
              background: "linear-gradient(135deg, #440154 0%, #21918C 100%)",
              color: "#ffffff",
              padding: "12px 22px",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: "0.95rem",
              boxShadow: "0 4px 12px rgba(67, 1, 84, 0.25)",
              transition: "all 0.2s ease"
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = "translateY(-2px)";
              e.target.style.boxShadow = "0 6px 20px rgba(67, 1, 84, 0.35)";
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "0 4px 12px rgba(67, 1, 84, 0.25)";
            }}
          >Nuevo producto</button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "14px" }}>
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Buscar por nombre, SKU o categoria"
            style={{
              padding: "12px 16px",
              borderRadius: "12px",
              border: "1px solid #E2E8F0",
              fontSize: "0.95rem",
              transition: "all 0.2s ease",
              outline: "none"
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "#440154";
              e.target.style.boxShadow = "0 0 0 3px rgba(67, 1, 84, 0.08)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "#E2E8F0";
              e.target.style.boxShadow = "none";
            }}
          />
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            style={{
              padding: "12px 16px",
              borderRadius: "12px",
              border: "1px solid #E2E8F0",
              fontSize: "0.95rem",
              background: "#ffffff",
              cursor: "pointer",
              outline: "none"
            }}
          >
            <option value="todas">Todas las categorias</option>
            {categories.map((item) => (
              <option key={item.id} value={item.nombre}>
                {item.nombre}
              </option>
            ))}
          </select>
        </div>

        {loading ? <div>Cargando productos...</div> : <ProductTable products={products} sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} onEdit={(product) => { setEditingProduct(product); setFormOpen(true); }} onDelete={handleDelete} />}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap", paddingTop: "16px", borderTop: "1px solid #F1F5F9" }}>
          <span style={{ color: "#64748B", fontSize: "0.9rem", fontWeight: 500 }}>Pagina {meta.page} de {meta.totalPages}</span>
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="button"
              onClick={() => loadProducts(Math.max(meta.page - 1, 1))}
              disabled={meta.page <= 1}
              style={{
                padding: "10px 16px",
                borderRadius: "10px",
                border: "1px solid #E2E8F0",
                background: meta.page <= 1 ? "#F8FAFC" : "#ffffff",
                color: meta.page <= 1 ? "#94A3B8" : "#475569",
                cursor: meta.page <= 1 ? "not-allowed" : "pointer",
                fontWeight: 500,
                transition: "all 0.2s ease"
              }}
            >Anterior</button>
            <button
              type="button"
              onClick={() => loadProducts(Math.min(meta.page + 1, meta.totalPages))}
              disabled={meta.page >= meta.totalPages}
              style={{
                padding: "10px 16px",
                borderRadius: "10px",
                border: "1px solid #E2E8F0",
                background: meta.page >= meta.totalPages ? "#F8FAFC" : "#ffffff",
                color: meta.page >= meta.totalPages ? "#94A3B8" : "#475569",
                cursor: meta.page >= meta.totalPages ? "not-allowed" : "pointer",
                fontWeight: 500,
                transition: "all 0.2s ease"
              }}
            >Siguiente</button>
          </div>
        </div>
      </section>

      <ProductForm
        open={formOpen}
        title={editingProduct ? "Editar producto" : "Nuevo producto"}
        initialValues={editingProduct}
        onClose={() => { setFormOpen(false); setEditingProduct(null); }}
        onSubmit={handleSave}
        saving={saving}
        categories={categories}
        currencies={currencies}
      />
    </div>
  );
}

export default ProductsPage;
