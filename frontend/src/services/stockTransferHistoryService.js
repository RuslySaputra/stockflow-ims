import api from "./api";

export const getStockTransferHistory = async (filters = {}) => {
  const response = await api.get("/stock-transfers/history", {
    params: {
      search: filters.search || "",
      start_date: filters.start_date || "",
      end_date: filters.end_date || "",
      page: filters.page || 1,
    },
  });

  return response.data.data;
};
