import React, { useEffect, useMemo, useState } from "react";

const emptyCategory = { nombre: "", descripcion: "" };

function CategoryForm({ open, title, initialValues, onClose, onSubmit, saving }) {
  const [form, setForm] = useState(emptyCategory);
  const [errors, setErrors] = useState({});

  const sourceValues = useMemo(() => ({ ...emptyCategory, ...initialValues }), [initialValues]);

  useEffect(() => {
    setForm(sourceValues);
    setErrors({});
  }, [sourceValues, open]);

  if (!open) return null;

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!String(form.nombre || "").trim()) next.nombre = "Campo obligatorio.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({ ...form, nombre: form.nombre.trim(), descripcion: form.descripcion?.trim() || null });
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.5)", display: "grid", placeItems: "center", zIndex: 50 }} onClick={onClose}>
      <div style={{ background: "#ffffff", borderRadius: 20, padding: 28, width: "100%", maxWidth: 480, boxShadow: "0 20px 60px rgba(15,23,42,0.2)" }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h3 style={{ margin: 0 }}>{title}</h3>
          <button type="button" onClick={onClose} style={{ border: "none", background: "transparent", fontSize: "1.2rem", cursor: "pointer", color: "#64748b" }}>×</button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 16 }}>
          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#374151" }}>Nombre *</span>
            <input value={form.nombre} onChange={(e) => updateField("nombre", e.target.value)} style={{ padding: "10px 14px", borderRadius: 10, border: `1px solid ${errors.nombre ? "#dc2626" : "#d1d5db"}`, fontSize: "0.95rem" }} />
            {errors.nombre && <small style={{ color: "#dc2626" }}>{errors.nombre}</small>}
          </label>
          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#374151" }}>Descripcion</span>
            <textarea value={form.descripcion || ""} onChange={(e) => updateField("descripcion", e.target.value)} rows="3" style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid #d1d5db", fontSize: "0.95rem", resize: "vertical" }} />
          </label>
          <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: "12px", borderRadius: 12, border: "1px solid #d1d5db", background: "#ffffff", cursor: "pointer", fontWeight: 600 }}>Cancelar</button>
            <button type="submit" disabled={saving} style={{ flex: 1, padding: "12px", borderRadius: 12, border: "none", background: "#2563eb", color: "#ffffff", cursor: "pointer", fontWeight: 600, opacity: saving ? 0.6 : 1 }}>
              {saving ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CategoryForm;