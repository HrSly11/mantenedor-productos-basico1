import React, { useEffect, useMemo, useState } from "react";
import styles from "./ProductForm.module.css";

const emptyProduct = {
  sku: "",
  nombre: "",
  descripcion: "",
  categoria_id: "",
  precio_compra: "",
  precio_venta: "",
  stock_actual: "",
  stock_minimo: "",
  proveedor: "",
  currency_id: "",
};

function ProductForm({ open, title, initialValues, onClose, onSubmit, saving, categories = [], currencies = [] }) {
  const [form, setForm] = useState(emptyProduct);
  const [errors, setErrors] = useState({});

  const sourceValues = useMemo(() => {
    const values = { ...emptyProduct, ...initialValues };
    // Normalizar categoria si viene como objeto (desde la API)
    if (values.categoria && typeof values.categoria === "object") {
      values.categoria_id = values.categoria.id || "";
    }
    // Normalizar currency si viene como objeto (desde la API)
    if (values.currency && typeof values.currency === "object") {
      values.currency_id = values.currency.id || "";
    }
    return values;
  }, [initialValues]);

  useEffect(() => {
    setForm(sourceValues);
    setErrors({});
  }, [sourceValues, open]);

  if (!open) {
    return null;
  }

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const validate = () => {
    const nextErrors = {};
    const requiredText = ["sku", "nombre", "proveedor"];
    requiredText.forEach((field) => {
      if (!String(form[field] || "").trim()) {
        nextErrors[field] = "Campo obligatorio.";
      }
    });

    // Validar categoria_id
    if (!form.categoria_id || form.categoria_id === "") {
      nextErrors.categoria_id = "Debe seleccionar una categoria.";
    }

    // Validar currency_id
    if (!form.currency_id || form.currency_id === "") {
      nextErrors.currency_id = "Debe seleccionar una moneda.";
    }

    ["precio_compra", "precio_venta", "stock_actual", "stock_minimo"].forEach((field) => {
      const value = Number(form[field]);
      if (form[field] === "" || Number.isNaN(value)) {
        nextErrors[field] = "Valor numerico requerido.";
        return;
      }
      if (value < 0) {
        nextErrors[field] = "Debe ser mayor o igual a cero.";
      }
      if (["stock_actual", "stock_minimo"].includes(field) && !Number.isInteger(value)) {
        nextErrors[field] = "Debe ser un numero entero.";
      }
    });

    if (!nextErrors.precio_compra && !nextErrors.precio_venta && Number(form.precio_venta) < Number(form.precio_compra)) {
      nextErrors.precio_venta = "No debe ser menor al precio de compra.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) {
      return;
    }
    onSubmit({
      ...form,
      categoria_id: Number(form.categoria_id),
      currency_id: Number(form.currency_id),
      precio_compra: Number(form.precio_compra),
      precio_venta: Number(form.precio_venta),
      stock_actual: Number(form.stock_actual),
      stock_minimo: Number(form.stock_minimo),
    });
  };

  const inputClass = (field) => `${styles.input} ${errors[field] ? styles.inputError : ""}`;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(event) => event.stopPropagation()}>
        <div className={styles.header}>
          <div>
            <h3 className={styles.title}>{title}</h3>
            <p className={styles.subtitle}>Complete los campos obligatorios y verifique el SKU unico.</p>
          </div>
          <button type="button" className={styles.closeButton} onClick={onClose}>Cerrar</button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <label className={styles.field}><span>SKU</span><input className={inputClass("sku")} value={form.sku} onChange={(event) => updateField("sku", event.target.value)} />{errors.sku ? <small className={styles.error}>{errors.sku}</small> : null}</label>
          <label className={styles.field}><span>Nombre</span><input className={inputClass("nombre")} value={form.nombre} onChange={(event) => updateField("nombre", event.target.value)} />{errors.nombre ? <small className={styles.error}>{errors.nombre}</small> : null}</label>
          <label className={styles.field}>
            <span>Categoria *</span>
            <select
              className={inputClass("categoria_id")}
              value={form.categoria_id}
              onChange={(event) => updateField("categoria_id", event.target.value)}
            >
              <option value="">Seleccione una categoria</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.nombre}</option>
              ))}
            </select>
            {errors.categoria_id ? <small className={styles.error}>{errors.categoria_id}</small> : null}
          </label>
          <label className={styles.field}>
            <span>Moneda *</span>
            <select
              className={inputClass("currency_id")}
              value={form.currency_id}
              onChange={(event) => updateField("currency_id", event.target.value)}
            >
              <option value="">Seleccione una moneda</option>
              {currencies.map((cur) => (
                <option key={cur.id} value={cur.id}>{cur.codigo} - {cur.nombre} ({cur.simbolo})</option>
              ))}
            </select>
            {errors.currency_id ? <small className={styles.error}>{errors.currency_id}</small> : null}
          </label>
          <label className={styles.field}><span>Proveedor *</span><input className={inputClass("proveedor")} value={form.proveedor} onChange={(event) => updateField("proveedor", event.target.value)} />{errors.proveedor ? <small className={styles.error}>{errors.proveedor}</small> : null}</label>
          <label className={styles.field}><span>Precio de compra</span><input type="number" step="0.01" min="0" className={inputClass("precio_compra")} value={form.precio_compra} onChange={(event) => updateField("precio_compra", event.target.value)} />{errors.precio_compra ? <small className={styles.error}>{errors.precio_compra}</small> : null}</label>
          <label className={styles.field}><span>Precio de venta</span><input type="number" step="0.01" min="0" className={inputClass("precio_venta")} value={form.precio_venta} onChange={(event) => updateField("precio_venta", event.target.value)} />{errors.precio_venta ? <small className={styles.error}>{errors.precio_venta}</small> : null}</label>
          <label className={styles.field}><span>Stock actual</span><input type="number" min="0" step="1" className={inputClass("stock_actual")} value={form.stock_actual} onChange={(event) => updateField("stock_actual", event.target.value)} />{errors.stock_actual ? <small className={styles.error}>{errors.stock_actual}</small> : null}</label>
          <label className={styles.field}><span>Stock minimo</span><input type="number" min="0" step="1" className={inputClass("stock_minimo")} value={form.stock_minimo} onChange={(event) => updateField("stock_minimo", event.target.value)} />{errors.stock_minimo ? <small className={styles.error}>{errors.stock_minimo}</small> : null}</label>
          <label className={`${styles.field} ${styles.fullWidth}`}><span>Descripcion</span><textarea className={styles.textarea} rows="4" value={form.descripcion} onChange={(event) => updateField("descripcion", event.target.value)} /></label>
          <div className={styles.actions}>
            <button type="button" className={styles.secondaryButton} onClick={onClose}>Cancelar</button>
            <button type="submit" className={styles.primaryButton} disabled={saving}>{saving ? "Guardando..." : "Guardar"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProductForm;
