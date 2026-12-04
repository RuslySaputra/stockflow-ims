import api from "./api";

// Mengambil daftar produk untuk dropdown Stock In dan Stock Out
export const getProducts = async () => {
  const response = await api.get("/products", {
    params: {
      per_page: 1000,
      status: 1,
    },
  });

  return response.data.data.data;
};

// Mengambil daftar produk untuk halaman Product Management
export const getProductList = async (params = {}) => {
  const response = await api.get("/products", {
    params,
  });

  return response.data.data;
};

// Menambahkan produk
export const createProduct = async (payload) => {
  const response = await api.post("/products", payload);

  return response.data;
};

// Mengedit produk
export const updateProduct = async (id, payload) => {
  const response = await api.put(`/products/${id}`, payload);

  return response.data;
};

// Menonaktifkan produk
export const deactivateProduct = async (id) => {
  const response = await api.delete(`/products/${id}`);

  return response.data;
};
