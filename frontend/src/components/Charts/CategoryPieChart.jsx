import React from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import styles from "./ChartCard.module.css";

const COLORS = ["#440154", "#21918C", "#FDE725", "#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"];

function CategoryPieChart({ data }) {
  return (
    <section className={styles.card}>
      <h3 className={styles.title}>Distribucion de valor por categoria</h3>
      <p className={styles.text}>Participacion del valor del inventario entre categorias.</p>
      <ResponsiveContainer width="100%" height={320}>
        <PieChart>
          <Pie data={data} dataKey="valor" nameKey="categoria" outerRadius={110} label>
            {data.map((entry, index) => (
              <Cell key={`${entry.categoria}-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => [`S/ ${Number(value).toFixed(2)}`, "Valor"]} />
        </PieChart>
      </ResponsiveContainer>
    </section>
  );
}

export default CategoryPieChart;
