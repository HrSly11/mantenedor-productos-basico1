import React from "react";
import styles from "./KpiCard.module.css";

function KpiCard({ label, value, helper, tone = "blue" }) {
  return (
    <article className={`${styles.card} ${styles[tone]}`}>
      <span className={styles.label}>{label}</span>
      <strong className={styles.value}>{value}</strong>
      {helper ? <span className={styles.helper}>{helper}</span> : null}
    </article>
  );
}

export default KpiCard;
