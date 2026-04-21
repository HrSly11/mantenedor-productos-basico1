import React from "react";
import styles from "./ProductTable.module.css";

const columns = [
  { key: "sku", label: "SKU" },
  { key: "nombre", label: "Nombre" },
  { key: "categoria", label: "Categoria" },
  { key: "precio_compra", label: "P. compra" },
  { key: "precio_venta", label: "P. venta" },
  { key: "stock_actual", label: "Stock" },
  { key: "stock_minimo", label: "Minimo" },
  { key: "proveedor", label: "Proveedor" },
];

function ProductTable({ products, sortBy, sortOrder, onSort, onEdit, onDelete }) {
  const renderSort = (key) => {
    if (sortBy !== key) {
      return "";
    }
    return sortOrder === "ASC" ? " ^" : " v";
  };

  const formatCurrency = (product, amount) => {
    const symbol = product.currency?.simbolo || "S/";
    return `${symbol} ${Number(amount || 0).toFixed(2)}`;
  };

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>
                <button type="button" className={styles.sortButton} onClick={() => onSort(column.key)}>
                  {column.label}{renderSort(column.key)}
                </button>
              </th>
            ))}
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {products.length === 0 ? (
            <tr>
              <td colSpan="9" className={styles.empty}>No se encontraron productos para los filtros aplicados.</td>
            </tr>
          ) : products.map((product) => (
            <tr key={product.id} className={styles.row} onClick={() => onEdit(product)}>
              <td>{product.sku}</td>
              <td>{product.nombre}</td>
              <td>{product.categoria?.nombre || "Sin categoria"}</td>
              <td>{formatCurrency(product, product.precio_compra)}</td>
              <td>{formatCurrency(product, product.precio_venta)}</td>
              <td>{product.stock_actual}</td>
              <td>{product.stock_minimo}</td>
              <td>{product.proveedor}</td>
              <td>
                <div className={styles.actions}>
                  <button type="button" className={styles.editButton} onClick={(event) => { event.stopPropagation(); onEdit(product); }}>Editar</button>
                  <button type="button" className={styles.deleteButton} onClick={(event) => { event.stopPropagation(); onDelete(product); }}>Eliminar</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ProductTable;
