import React from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import styles from "./ChartCard.module.css";

function CategoryBarChart({ data }) {
  return (
    <section className={styles.card}>
      <h3 className={styles.title}>Top 10 categorias por cantidad</h3>
      <p className={styles.text}>Visualizacion del volumen de productos por categoria.</p>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data} margin={{ top: 8, right: 16, left: -20, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="categoria" tick={{ fontSize: 11 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
          <Tooltip />
          <Bar dataKey="cantidad" fill="#440154" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </section>
  );
}

export default CategoryBarChart;
