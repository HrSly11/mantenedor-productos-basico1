import React from "react";
import styles from "./ReorderTable.module.css";

function ReorderTable({ rows }) {
  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <div>
          <h3 className={styles.title}>Tabla de reorden</h3>
          <p className={styles.text}>Productos con stock actual por debajo del minimo.</p>
        </div>
        <span className={styles.badge}>{rows.length} items</span>
      </div>
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>SKU</th>
              <th>Nombre</th>
              <th>Stock actual</th>
              <th>Stock minimo</th>
              <th>Proveedor</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan="5" className={styles.empty}>No hay productos pendientes de reorden.</td></tr>
            ) : rows.map((row) => (
              <tr key={row.id || row.sku}>
                <td>{row.sku}</td>
                <td>{row.nombre}</td>
                <td>{row.stock_actual}</td>
                <td>{row.stock_minimo}</td>
                <td>{row.proveedor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default ReorderTable;
