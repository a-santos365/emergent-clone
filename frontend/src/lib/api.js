import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const api = {
  getStats: () => axios.get(`${API}/dashboard/stats`),

  getCategories: () => axios.get(`${API}/categories`),
  createCategory: (data) => axios.post(`${API}/categories`, data),
  updateCategory: (id, data) => axios.put(`${API}/categories/${id}`, data),
  deleteCategory: (id) => axios.delete(`${API}/categories/${id}`),

  getProducts: () => axios.get(`${API}/products`),
  createProduct: (data) => axios.post(`${API}/products`, data),
  updateProduct: (id, data) => axios.put(`${API}/products/${id}`, data),
  deleteProduct: (id) => axios.delete(`${API}/products/${id}`),

  searchMarket: (data) => axios.post(`${API}/market-research/search`, data),
  getResearch: () => axios.get(`${API}/market-research`),
  deleteResearch: (id) => axios.delete(`${API}/market-research/${id}`),
  clearResearch: () => axios.delete(`${API}/market-research`),
  addCompetitor: (data) => axios.post(`${API}/market-research/competitor`, data),

  calculateMarkup: (data) => axios.post(`${API}/markup/calculate`, data),
  aiSuggest: (data) => axios.post(`${API}/markup/ai-suggest`, data),
};

export const formatBRL = (value) => {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value || 0);
};
