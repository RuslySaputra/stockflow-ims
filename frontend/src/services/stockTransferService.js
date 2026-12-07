import api from "./api";

export const createStockTransfer = async (data) => {
  const response = await api.post("/stock-transfers", data);

  return response.data;
};

export const getAvailableStock = async (productId, warehouseId) => {
  const response = await api.get("/stock-transfers/available-stock", {
    params: {
      product_id: productId,
      warehouse_id: warehouseId,
    },
  });

  return response.data.data.quantity;
};
