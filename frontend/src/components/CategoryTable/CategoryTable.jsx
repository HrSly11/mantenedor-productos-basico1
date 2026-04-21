import React from "react";

function CategoryTable({ categories, onEdit, onDelete }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#f8fafc" }}>
            <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "0.85rem", color: "#64748b" }}>Nombre</th>
            <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "0.85rem", color: "#64748b" }}>Descripcion</th>
            <th style={{ padding: "12px 16px", textAlign: "center", fontSize: "0.85rem", color: "#64748b" }}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {categories.length === 0 ? (
            <tr><td colSpan="3" style={{ padding: "24px", textAlign: "center", color: "#94a3b8" }}>No hay categorías registradas.</td></tr>
          ) : categories.map((cat) => (
            <tr key={cat.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
              <td style={{ padding: "14px 16px" }}>{cat.nombre}</td>
              <td style={{ padding: "14px 16px", color: "#64748b" }}>{cat.descripcion || "—"}</td>
              <td style={{ padding: "14px 16px", textAlign: "center" }}>
                <button type="button" onClick={() => onEdit(cat)} style={{ marginRight: 8, padding: "6px 12px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#ffffff", cursor: "pointer", fontSize: "0.85rem" }}>Editar</button>
                <button type="button" onClick={() => onDelete(cat)} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #fca5a5", background: "#ffffff", color: "#dc2626", cursor: "pointer", fontSize: "0.85rem" }}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default CategoryTable;