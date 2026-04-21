import React, { useEffect, useState } from "react";
import ReportCard from "../components/Reports/ReportCard";
import { downloadAnalysisReport, downloadInventoryReport, getCategories } from "../services/api";

function ReportsPage() {
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("todas");
  const [inventoryLoading, setInventoryLoading] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await getCategories();
        setCategories(response.data);
      } catch (_error) {
        setMessage("No se pudieron cargar las categorias para el filtro del reporte.");
      }
    };

    loadCategories();
  }, []);

  const handleInventory = async () => {
    try {
      setInventoryLoading(true);
      setMessage("");
      await downloadInventoryReport(category);
      setMessage("Reporte operacional generado correctamente.");
    } catch (_error) {
      setMessage("No se pudo descargar el reporte operacional.");
    } finally {
      setInventoryLoading(false);
    }
  };

  const handleAnalysis = async () => {
    try {
      setAnalysisLoading(true);
      setMessage("");
      await downloadAnalysisReport();
      setMessage("Reporte de gestion generado correctamente.");
    } catch (_error) {
      setMessage("No se pudo descargar el reporte de gestion.");
    } finally {
      setAnalysisLoading(false);
    }
  };

  return (
    <div style={{ display: "grid", gap: "24px" }}>
      {message ? (
        <div style={{
          background: "linear-gradient(135deg, #DBEAFE 0%, #EFF6FF 100%)",
          color: "#1D4ED8",
          padding: "16px 20px",
          borderRadius: "12px",
          border: "1px solid #BFDBFE",
          fontWeight: 500
        }}>{message}</div>
      ) : null}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: "24px" }}>
        <ReportCard title="Listado del Inventario Actual" description="Genera el reporte operacional en PDF con el listado completo del inventario y filtro por categoria." actionLabel="Descargar PDF" onAction={handleInventory} loading={inventoryLoading} accent="blue">
          <label style={{ display: "grid", gap: 8 }}>
            <span>Categoria</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)} style={{ padding: 12, borderRadius: 12, border: "1px solid #cbd5e1" }}>
              <option value="todas">Todas las categorias</option>
              {categories.map((item) => <option key={item.id} value={item.nombre}>{item.nombre}</option>)}
            </select>
          </label>
        </ReportCard>

        <ReportCard title="Analisis de Inventario y Bajo Stock" description="Genera el reporte de gestion con KPIs, visualizaciones y tabla de reorden en PDF." actionLabel="Descargar PDF" onAction={handleAnalysis} loading={analysisLoading} accent="green">
          <div>Incluye KPIs de inventario, grafico de barras, distribucion por categoria y productos por reordenar.</div>
          <div>Formato profesional listo para descarga y presentacion.</div>
        </ReportCard>
      </div>
    </div>
  );
}

export default ReportsPage;
