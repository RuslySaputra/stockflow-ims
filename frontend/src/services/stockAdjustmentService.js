import api from "./api";

export const createStockAdjustment = async (data) => {
  const response = await api.post("/stock-adjustments", data);
  return response.data;
};
