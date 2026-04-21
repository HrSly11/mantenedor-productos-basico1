import React, { useEffect, useState } from "react";
import CurrencyForm from "../components/CurrencyForm/CurrencyForm";
import CurrencyTable from "../components/CurrencyTable/CurrencyTable";
import { createCurrency, deleteCurrency, getAllCurrencies, updateCurrency } from "../services/api";

function CurrenciesPage() {
  const [currencies, setCurrencies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const loadCurrencies = async () => {
    try {
      setLoading(true);
      const response = await getAllCurrencies();
      setCurrencies(response.data);
    } catch (error) {
      setMessage({ type: "error", text: error.response?.data?.message || "No se pudieron cargar las monedas." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCurrencies(); }, []);

  const handleSave = async (payload) => {
    try {
      setSaving(true);
      setMessage({ type: "", text: "" });
      if (editing) {
        await updateCurrency(editing.id, payload);
        setMessage({ type: "success", text: "Moneda actualizada correctamente." });
      } else {
        await createCurrency(payload);
        setMessage({ type: "success", text: "Moneda creada correctamente." });
      }
      setFormOpen(false);
      setEditing(null);
      await loadCurrencies();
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

  const handleDelete = async (currency) => {
    const confirmed = window.confirm(`¿Está seguro de eliminar la moneda "${currency.nombre}"?`);
    if (!confirmed) return;
    try {
      await deleteCurrency(currency.id);
      setMessage({ type: "success", text: "Moneda eliminada correctamente." });
      await loadCurrencies();
    } catch (error) {
      setMessage({ type: "error", text: error.response?.data?.message || "No se pudo eliminar." });
    }
  };

  const handleSetDefault = async (currency) => {
    const confirmed = window.confirm(`¿Establecer "${currency.nombre}" como moneda predeterminada?\n\nEsto cambiará la moneda predeterminada actual.`);
    if (!confirmed) return;
    try {
      setLoading(true);
      await updateCurrency(currency.id, { es_default: true });
      setMessage({ type: "success", text: `"${currency.nombre}" ahora es la moneda predeterminada.` });
      await loadCurrencies();
    } catch (error) {
      setMessage({ type: "error", text: error.response?.data?.message || "No se pudo establecer la moneda predeterminada." });
    } finally {
      setLoading(false);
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
            }}>Monedas</h3>
            <p style={{ margin: "8px 0 0", color: "#64748B", fontSize: "0.95rem" }}>{currencies.length} monedas registradas</p>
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
            Nueva moneda
          </button>
        </div>
        {loading ? <div>Cargando...</div> : <CurrencyTable currencies={currencies} onEdit={(c) => { setEditing(c); setFormOpen(true); }} onDelete={handleDelete} onSetDefault={handleSetDefault} />}
      </section>
      <CurrencyForm open={formOpen} title={editing ? "Editar moneda" : "Nueva moneda"} initialValues={editing} onClose={() => { setFormOpen(false); setEditing(null); }} onSubmit={handleSave} saving={saving} />
    </div>
  );
}

export default CurrenciesPage;