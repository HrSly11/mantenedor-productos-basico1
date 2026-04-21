import React, { useEffect, useState } from "react";
import KpiCard from "../components/Dashboard/KpiCard";
import ReorderTable from "../components/Dashboard/ReorderTable";
import CategoryBarChart from "../components/Charts/CategoryBarChart";
import CategoryPieChart from "../components/Charts/CategoryPieChart";
import { getAllCurrencies, getDashboardStats } from "../services/api";

function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [currencies, setCurrencies] = useState([]);
  const [error, setError] = useState("");

  const defaultCurrency = currencies.find((c) => c.es_default);
  const currencySymbol = defaultCurrency?.simbolo || "S/";

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [statsResponse, currenciesResponse] = await Promise.all([
          getDashboardStats(),
          getAllCurrencies()
        ]);
        setStats(statsResponse.data);
        setCurrencies(currenciesResponse.data);
      } catch (requestError) {
        setError(requestError.response?.data?.message || "No se pudo cargar el dashboard.");
      }
    };

    loadStats();
  }, []);

  if (error) {
    return (
      <div style={{
        color: "#991B1B",
        background: "linear-gradient(135deg, #FEE2E2 0%, #FFF7F7 100%)",
        padding: "20px 24px",
        borderRadius: "14px",
        border: "1px solid #FECACA",
        fontWeight: 500
      }}>{error}</div>
    );
  }

  if (!stats) {
    return (
      <div style={{
        background: "#ffffff",
        padding: "24px 28px",
        borderRadius: "16px",
        border: "1px solid #E2E8F0",
        boxShadow: "0 4px 16px rgba(67, 1, 84, 0.06)",
        color: "#64748B"
      }}>Cargando metricas...</div>
    );
  }

  return (
    <div style={{ display: "grid", gap: "28px" }}>
      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px" }}>
        <KpiCard label="Total de productos unicos" value={stats.totalProductos} tone="blue" />
        <KpiCard label="Valor total del inventario" value={`${currencySymbol} ${stats.valorTotalInventario.toFixed(2)}`} tone="green" />
        <KpiCard label="Productos con bajo stock" value={stats.productosBajoStock} tone={stats.productosBajoStock > 0 ? "red" : "green"} />
        <KpiCard label="Producto mas valioso" value={stats.productoMasValioso?.nombre || "Sin datos"} helper={stats.productoMasValioso ? `${currencySymbol} ${stats.productoMasValioso.valor.toFixed(2)}` : ""} tone="purple" />
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", gap: "24px" }}>
        <CategoryBarChart data={stats.topCategorias} />
        <CategoryPieChart data={stats.distribucionValor} />
      </section>

      <ReorderTable rows={stats.tablaReorden} />
    </div>
  );
}

export default DashboardPage;
