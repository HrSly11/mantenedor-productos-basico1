import React from "react";
import styles from "./ReportCard.module.css";

function ReportCard({ title, description, children, actionLabel, onAction, accent = "blue", loading = false }) {
  return (
    <article className={`${styles.card} ${styles[accent]}`}>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.description}>{description}</p>
      <div className={styles.body}>{children}</div>
      <button type="button" className={styles.button} onClick={onAction} disabled={loading}>
        {loading ? "Generando..." : actionLabel}
      </button>
    </article>
  );
}

export default ReportCard;
