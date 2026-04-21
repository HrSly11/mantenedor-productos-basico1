import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
});

const downloadBlob = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const getProducts = (params) => api.get("/products", { params });
export const getProduct = (id) => api.get(`/products/${id}`);
export const createProduct = (payload) => api.post("/products", payload);
export const updateProduct = (id, payload) => api.put(`/products/${id}`, payload);
export const deleteProduct = (id) => api.delete(`/products/${id}`);
export const getDashboardStats = () => api.get("/products/stats");
export const getCategories = () => api.get("/products/categorias");

export const getAllCategories = () => api.get("/categories");
export const getCategory = (id) => api.get(`/categories/${id}`);
export const createCategory = (payload) => api.post("/categories", payload);
export const updateCategory = (id, payload) => api.put(`/categories/${id}`, payload);
export const deleteCategory = (id) => api.delete(`/categories/${id}`);

export const getAllCurrencies = () => api.get("/currencies");
export const getCurrency = (id) => api.get(`/currencies/${id}`);
export const createCurrency = (payload) => api.post("/currencies", payload);
export const updateCurrency = (id, payload) => api.put(`/currencies/${id}`, payload);
export const deleteCurrency = (id) => api.delete(`/currencies/${id}`);

export const downloadInventoryReport = async (categoria = "todas") => {
  const response = await api.get(`/reports/inventario?categoria=${encodeURIComponent(categoria)}`, {
    responseType: "blob",
  });
  downloadBlob(response.data, "listado-inventario-actual.pdf");
};

export const downloadAnalysisReport = async () => {
  const response = await api.get("/reports/analisis", { responseType: "blob" });
  downloadBlob(response.data, "analisis-inventario-bajo-stock.pdf");
};

export default api;