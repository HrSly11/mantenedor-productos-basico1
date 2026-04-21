import React from "react";

function CurrencyTable({ currencies, onEdit, onDelete, onSetDefault }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#f8fafc" }}>
            <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "0.85rem", color: "#64748b" }}>Codigo</th>
            <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "0.85rem", color: "#64748b" }}>Nombre</th>
            <th style={{ padding: "12px 16px", textAlign: "center", fontSize: "0.85rem", color: "#64748b" }}>Simbolo</th>
            <th style={{ padding: "12px 16px", textAlign: "right", fontSize: "0.85rem", color: "#64748b" }}>Tasa cambio</th>
            <th style={{ padding: "12px 16px", textAlign: "center", fontSize: "0.85rem", color: "#64748b" }}>Default</th>
            <th style={{ padding: "12px 16px", textAlign: "center", fontSize: "0.85rem", color: "#64748b" }}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {currencies.length === 0 ? (
            <tr><td colSpan="6" style={{ padding: "24px", textAlign: "center", color: "#94a3b8" }}>No hay monedas registradas.</td></tr>
          ) : currencies.map((cur) => (
            <tr key={cur.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
              <td style={{ padding: "14px 16px", fontWeight: 600 }}>{cur.codigo}</td>
              <td style={{ padding: "14px 16px" }}>{cur.nombre}</td>
              <td style={{ padding: "14px 16px", textAlign: "center", fontSize: "1.2rem" }}>{cur.simbolo}</td>
              <td style={{ padding: "14px 16px", textAlign: "right" }}>{Number(cur.tasa_cambio).toFixed(4)}</td>
              <td style={{ padding: "14px 16px", textAlign: "center" }}>
                {cur.es_default ? <span style={{ background: "#dcfce7", color: "#16a34a", padding: "3px 10px", borderRadius: 20, fontSize: "0.8rem", fontWeight: 600 }}>Si</span> : <span style={{ color: "#94a3b8" }}>—</span>}
              </td>
              <td style={{ padding: "14px 16px", textAlign: "center" }}>
                {!cur.es_default && (
                  <button
                    type="button"
                    onClick={() => onSetDefault(cur)}
                    title="Establecer como predeterminada"
                    style={{
                      marginRight: 8,
                      padding: "6px 10px",
                      borderRadius: 8,
                      border: "1px solid #10b981",
                      background: "#ffffff",
                      color: "#059669",
                      cursor: "pointer",
                      fontSize: "0.85rem",
                      fontWeight: 600
                    }}
                  >
                    ★ Predeterminar
                  </button>
                )}
                <button type="button" onClick={() => onEdit(cur)} style={{ marginRight: 8, padding: "6px 12px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#ffffff", cursor: "pointer", fontSize: "0.85rem" }}>Editar</button>
                <button type="button" onClick={() => onDelete(cur)} disabled={cur.es_default} title={cur.es_default ? "No se puede eliminar la moneda predeterminada" : ""} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #fca5a5", background: "#ffffff", color: "#dc2626", cursor: cur.es_default ? "not-allowed" : "pointer", fontSize: "0.85rem", opacity: cur.es_default ? 0.4 : 1 }}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default CurrencyTable;