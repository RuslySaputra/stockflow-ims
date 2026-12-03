import api from "./api";

export const createStockMovement = async (payload) => {
  const response = await api.post("/stock-movements", payload);
  return response.data;
};
