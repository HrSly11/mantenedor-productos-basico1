import React, { useEffect, useState } from "react";
import CategoryForm from "../components/CategoryForm/CategoryForm";
import CategoryTable from "../components/CategoryTable/CategoryTable";
import { createCategory, deleteCategory, getAllCategories, updateCategory } from "../services/api";

function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const response = await getAllCategories();
      setCategories(response.data.data || response.data);
    } catch (error) {
      setMessage({ type: "error", text: error.response?.data?.message || "No se pudieron cargar las categorías." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCategories(); }, []);

  const handleSave = async (payload) => {
    try {
      setSaving(true);
      setMessage({ type: "", text: "" });
      if (editing) {
        await updateCategory(editing.id, payload);
        setMessage({ type: "success", text: "Categoría actualizada correctamente." });
      } else {
        await createCategory(payload);
        setMessage({ type: "success", text: "Categoría creada correctamente." });
      }
      setFormOpen(false);
      setEditing(null);
      await loadCategories();
    } catch (error) {
      const errors = error.response?.data?.errors;
      setMessage({
        type: "error",
        text: Array.isArray(errors) ? errors.join(" ") : error.response?.data?.message || "No se pudo guardar.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category) => {
    const confirmed = window.confirm(`¿Está seguro de eliminar la categoría "${category.nombre}"?`);
    if (!confirmed) return;
    try {
      await deleteCategory(category.id);
      setMessage({ type: "success", text: "Categoría eliminada correctamente." });
      await loadCategories();
    } catch (error) {
      setMessage({ type: "error", text: error.response?.data?.message || "No se pudo eliminar." });
    }
  };

  return (
    <div style={{ display: "grid", gap: "24px" }}>
      {message.text ? (
        <div style={{
          background: message.type === "error"
            ? "linear-gradient(135deg, #FEE2E2 0%, #FFF7F7 100%)"
            : "linear-gradient(135deg, #DBEAFE 0%, #EFF6FF 100%)",
          color: message.type === "error" ? "#991B1B" : "#1D4ED8",
          padding: "16px 20px",
          borderRadius: "12px",
          border: `1px solid ${message.type === "error" ? "#FECACA" : "#BFDBFE"}`,
          fontWeight: 500
        }}>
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
            }}>Categorías</h3>
            <p style={{ margin: "8px 0 0", color: "#64748B", fontSize: "0.95rem" }}>{categories.length} categorías registradas</p>
          </div>
          <button
            type="button"
            onClick={() => { setEditing(null); setFormOpen(true); }}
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
          >
            Nueva categoría
          </button>
        </div>
        {loading ? <div>Cargando...</div> : <CategoryTable categories={categories} onEdit={(c) => { setEditing(c); setFormOpen(true); }} onDelete={handleDelete} />}
      </section>
      <CategoryForm open={formOpen} title={editing ? "Editar categoría" : "Nueva categoría"} initialValues={editing} onClose={() => { setFormOpen(false); setEditing(null); }} onSubmit={handleSave} saving={saving} />
    </div>
  );
}

export default CategoriesPage;