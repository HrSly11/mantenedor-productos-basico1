import React, { useEffect, useMemo, useState } from "react";

const emptyCurrency = { codigo: "", nombre: "", simbolo: "", tasa_cambio: "", es_default: false };

function CurrencyForm({ open, title, initialValues, onClose, onSubmit, saving }) {
  const [form, setForm] = useState(emptyCurrency);
  const [errors, setErrors] = useState({});

  const sourceValues = useMemo(() => ({ ...emptyCurrency, ...initialValues, tasa_cambio: initialValues?.tasa_cambio ?? "" }), [initialValues]);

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
    if (!String(form.codigo || "").trim() || form.codigo.length !== 3) next.codigo = "Debe tener exactamente 3 caracteres.";
    if (!String(form.nombre || "").trim()) next.nombre = "Campo obligatorio.";
    if (!String(form.simbolo || "").trim()) next.simbolo = "Campo obligatorio.";
    const tasa = Number(form.tasa_cambio);
    if (form.tasa_cambio === "" || Number.isNaN(tasa) || tasa < 0) next.tasa_cambio = "Debe ser un número mayor o igual a cero.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      codigo: form.codigo.trim().toUpperCase(),
      nombre: form.nombre.trim(),
      simbolo: form.simbolo.trim(),
      tasa_cambio: Number(form.tasa_cambio),
      es_default: form.es_default,
    });
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.5)", display: "grid", placeItems: "center", zIndex: 50 }} onClick={onClose}>
      <div style={{ background: "#ffffff", borderRadius: 20, padding: 28, width: "100%", maxWidth: 480, boxShadow: "0 20px 60px rgba(15,23,42,0.2)" }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h3 style={{ margin: 0 }}>{title}</h3>
          <button type="button" onClick={onClose} style={{ border: "none", background: "transparent", fontSize: "1.2rem", cursor: "pointer", color: "#64748b" }}>×</button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#374151" }}>Codigo * (3 chars)</span>
              <input value={form.codigo} maxLength={3} onChange={(e) => updateField("codigo", e.target.value.toUpperCase())} style={{ padding: "10px 14px", borderRadius: 10, border: `1px solid ${errors.codigo ? "#dc2626" : "#d1d5db"}`, fontSize: "0.95rem", textTransform: "uppercase" }} />
              {errors.codigo && <small style={{ color: "#dc2626" }}>{errors.codigo}</small>}
            </label>
            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#374151" }}>Simbolo *</span>
              <input value={form.simbolo} onChange={(e) => updateField("simbolo", e.target.value)} style={{ padding: "10px 14px", borderRadius: 10, border: `1px solid ${errors.simbolo ? "#dc2626" : "#d1d5db"}`, fontSize: "0.95rem" }} />
              {errors.simbolo && <small style={{ color: "#dc2626" }}>{errors.simbolo}</small>}
            </label>
          </div>
          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#374151" }}>Nombre completo *</span>
            <input value={form.nombre} onChange={(e) => updateField("nombre", e.target.value)} style={{ padding: "10px 14px", borderRadius: 10, border: `1px solid ${errors.nombre ? "#dc2626" : "#d1d5db"}`, fontSize: "0.95rem" }} />
            {errors.nombre && <small style={{ color: "#dc2626" }}>{errors.nombre}</small>}
          </label>
          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#374151" }}>Tasa de cambio vs PEN *</span>
            <input type="number" step="0.000001" min="0" value={form.tasa_cambio} onChange={(e) => updateField("tasa_cambio", e.target.value)} style={{ padding: "10px 14px", borderRadius: 10, border: `1px solid ${errors.tasa_cambio ? "#dc2626" : "#d1d5db"}`, fontSize: "0.95rem" }} />
            {errors.tasa_cambio && <small style={{ color: "#dc2626" }}>{errors.tasa_cambio}</small>}
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
            <input type="checkbox" checked={form.es_default} onChange={(e) => updateField("es_default", e.target.checked)} />
            <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#374151" }}>Moneda predeterminada</span>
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

export default CurrencyForm;